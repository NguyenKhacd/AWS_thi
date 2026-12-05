"""Order endpoints: place an order (no online payment), look up by phone."""
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import ENGINE, order_lines, orders, products
from .. import rules

router = APIRouter(prefix="/api", tags=["orders"])


class Line(BaseModel):
    product_id: str
    quantity: int


class Customer(BaseModel):
    name: str
    phone: str
    email: str
    address: str


class OrderIn(BaseModel):
    customer: Customer
    lines: list[Line]


def _order_dict(conn, order_row) -> dict:
    lines = conn.execute(
        order_lines.select().where(order_lines.c.order_id == order_row.id)
    ).fetchall()
    subtotal = sum(l.unit_price * l.quantity for l in lines)
    return {
        "id": order_row.id, "code": order_row.code,
        "customer_name": order_row.customer_name, "phone": order_row.phone,
        "email": order_row.email, "address": order_row.address,
        "lines": [
            {"product_id": l.product_id, "product_name": l.product_name,
             "quantity": l.quantity, "unit_price": l.unit_price}
            for l in lines
        ],
        "subtotal": subtotal, "shipping_fee": order_row.shipping_fee,
        "total": order_row.total, "status": order_row.status,
        "created_at": order_row.created_at,
    }


@router.post("/orders", status_code=201)
def place_order(order_in: OrderIn):
    """All four customer fields are required; stock must cover every line."""
    c = order_in.customer
    missing = [f for f in ("name", "phone", "email", "address")
               if not getattr(c, f).strip()]
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing: {', '.join(missing)}")
    if not rules.valid_phone(c.phone):
        raise HTTPException(status_code=422, detail="Phone must be 10 digits starting with 0")
    if not rules.valid_email(c.email):
        raise HTTPException(status_code=422, detail="Invalid email")
    if not order_in.lines:
        raise HTTPException(status_code=422, detail="Cart is empty")

    with ENGINE.begin() as conn:
        subtotal = 0
        prepared = []
        for line in order_in.lines:
            row = conn.execute(
                products.select().where(products.c.id == line.product_id)
            ).fetchone()
            if row is None:
                raise HTTPException(status_code=404, detail=f"Unknown product {line.product_id}")
            if not rules.can_buy(row.stock, line.quantity):
                raise HTTPException(
                    status_code=409,
                    detail=f"Not enough stock for {row.name} (stock {row.stock})",
                )
            subtotal += row.price * line.quantity
            prepared.append((row, line.quantity))

        fee = rules.shipping_fee(subtotal)
        total = subtotal + fee
        code = "TO-" + secrets.token_hex(3).upper()
        created = datetime.now(timezone.utc).isoformat()

        cursor = conn.execute(orders.insert().values(
            code=code, customer_name=c.name.strip(), phone=c.phone.strip(),
            email=c.email.strip(), address=c.address.strip(),
            shipping_fee=fee, total=total, status="New", created_at=created,
        ))
        order_id = cursor.inserted_primary_key[0]

        for row, qty in prepared:
            conn.execute(order_lines.insert().values(
                order_id=order_id, product_id=row.id, product_name=row.name,
                quantity=qty, unit_price=row.price,
            ))
            conn.execute(
                products.update()
                .where(products.c.id == row.id)
                .values(stock=products.c.stock - qty)
            )

        order_row = conn.execute(
            orders.select().where(orders.c.id == order_id)
        ).fetchone()
        return _order_dict(conn, order_row)


@router.get("/orders")
def lookup_orders(phone: str):
    """Order lookup: a customer sees their orders by phone number."""
    with ENGINE.connect() as conn:
        rows = conn.execute(
            orders.select().where(orders.c.phone == phone)
            .order_by(orders.c.id.desc())
        ).fetchall()
        return [_order_dict(conn, r) for r in rows]
