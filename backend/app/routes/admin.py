"""Admin endpoints: manage products and orders."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .. import rules
from ..db import ENGINE, order_lines, orders, products
from .orders import _order_dict

router = APIRouter(prefix="/api/admin", tags=["admin"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int
    description: str = ""
    image: str | None = None


def _check(product: ProductIn):
    if product.category not in rules.CATEGORIES:
        raise HTTPException(status_code=422, detail="Bad category")
    if product.grade not in rules.GRADES:
        raise HTTPException(status_code=422, detail="Bad grade")
    if product.price <= 0 or product.stock < 0:
        raise HTTPException(status_code=422, detail="Bad price or stock")
    if not rules.valid_battery(product.category, product.battery):
        raise HTTPException(
            status_code=422,
            detail="Battery 0-100 is required for laptops, phones and tablets",
        )


def _new_id(conn) -> str:
    last = conn.execute(
        products.select().order_by(products.c.id.desc()).limit(1)
    ).fetchone()
    number = int(last.id[1:]) + 1 if last else 100
    return f"d{number}"


@router.get("/products")
def list_products():
    with ENGINE.connect() as conn:
        rows = conn.execute(products.select().order_by(products.c.id)).fetchall()
    return [dict(r._mapping) for r in rows]


@router.post("/products", status_code=201)
def add_product(product: ProductIn):
    _check(product)
    with ENGINE.begin() as conn:
        pid = _new_id(conn)
        conn.execute(products.insert().values(
            id=pid, name=product.name.strip(), category=product.category,
            grade=product.grade, battery=product.battery, price=product.price,
            stock=product.stock, description=product.description,
            image=product.image,
        ))
        row = conn.execute(
            products.select().where(products.c.id == pid)
        ).fetchone()
    return dict(row._mapping)


@router.put("/products/{product_id}")
def edit_product(product_id: str, product: ProductIn):
    _check(product)
    with ENGINE.begin() as conn:
        row = conn.execute(
            products.select().where(products.c.id == product_id)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            products.update().where(products.c.id == product_id).values(
                name=product.name.strip(), category=product.category,
                grade=product.grade, battery=product.battery,
                price=product.price, stock=product.stock,
                description=product.description, image=product.image,
            )
        )
        row = conn.execute(
            products.select().where(products.c.id == product_id)
        ).fetchone()
    return dict(row._mapping)


@router.delete("/products/{product_id}")
def delete_product(product_id: str, confirm: bool = False):
    """Delete asks for confirmation first."""
    if not confirm:
        raise HTTPException(status_code=400, detail="Pass confirm=true to delete")
    with ENGINE.begin() as conn:
        result = conn.execute(
            products.delete().where(products.c.id == product_id)
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
    return {"deleted": product_id}


@router.get("/orders")
def list_orders():
    """Newest first: order code, customer, total, status."""
    with ENGINE.connect() as conn:
        rows = conn.execute(
            orders.select().order_by(orders.c.id.desc())
        ).fetchall()
        return [_order_dict(conn, r) for r in rows]


@router.patch("/orders/{order_id}/status")
def set_status(order_id: int, status: str):
    """New, Shipping, Completed, Cancelled. Cancelled restocks the items."""
    status = status.capitalize()
    if status not in {"New", "Shipping", "Completed", "Cancelled"}:
        raise HTTPException(status_code=422, detail="Bad status")
    with ENGINE.begin() as conn:
        row = conn.execute(
            orders.select().where(orders.c.id == order_id)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Order not found")
        if status == "Cancelled" and row.status != "Cancelled":
            lines = conn.execute(
                order_lines.select().where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines:
                conn.execute(
                    products.update()
                    .where(products.c.id == line.product_id)
                    .values(stock=products.c.stock + line.quantity)
                )
        conn.execute(
            orders.update().where(orders.c.id == order_id)
            .values(status=status)
        )
        row = conn.execute(
            orders.select().where(orders.c.id == order_id)
        ).fetchone()
        return _order_dict(conn, row)


@router.get("/overview")
def overview():
    """Revenue, order count, low-stock and sold-out devices."""
    with ENGINE.begin() as conn:
        order_rows = conn.execute(orders.select()).fetchall()
        product_rows = conn.execute(products.select()).fetchall()
    active = [o for o in order_rows if o.status != "Cancelled"]
    low = [
        {"id": p.id, "name": p.name, "stock": p.stock}
        for p in product_rows if p.stock <= 3
    ]
    return {
        "revenue": sum(o.total for o in active),
        "orders": len(order_rows),
        "low_stock": low,
    }
