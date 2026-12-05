"""Product endpoints: list, search, filter, detail."""
from fastapi import APIRouter, HTTPException

from ..db import ENGINE, metadata, products

router = APIRouter(prefix="/api", tags=["products"])


def row_to_dict(row) -> dict:
    return {
        "id": row.id, "name": row.name, "category": row.category,
        "grade": row.grade, "battery": row.battery, "price": row.price,
        "stock": row.stock, "description": row.description, "image": row.image,
    }


@router.get("/products")
def list_products(search: str | None = None, category: str | None = None,
                  grade: str | None = None):
    """Search by name ignoring case; filter by category and grade."""
    with ENGINE.connect() as conn:
        query = products.select()
        if search:
            query = query.where(products.c.name.ilike(f"%{search}%"))
        if category:
            query = query.where(products.c.category == category)
        if grade:
            query = query.where(products.c.grade == grade)
        rows = conn.execute(query).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: str):
    with ENGINE.connect() as conn:
        row = conn.execute(
            products.select().where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_dict(row)


@router.get("/meta")
def meta():
    """Categories and grades with their display names."""
    import json
    from ..db import SEED_FILE
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    return {"categories": data["categories"], "grades": data["grades"]}
