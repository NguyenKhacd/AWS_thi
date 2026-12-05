"""Database engine and tables. One SQLite file, SQLAlchemy Core only."""
import json
from pathlib import Path

from sqlalchemy import (
    Column, Integer, String, Text, create_engine, MetaData, Table, insert,
)

ROOT = Path(__file__).resolve().parents[2]
DB_PATH = ROOT / "data" / "shop.db"
SEED_FILE = ROOT / "seed" / "seed-products.json"

metadata = MetaData()

products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def get_engine(db_path: Path | None = None):
    path = db_path or DB_PATH
    path.parent.mkdir(parents=True, exist_ok=True)
    return create_engine(f"sqlite:///{path}")


def load_seed_data(conn) -> int:
    """Load seed products into an empty products table. Returns count."""
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    count = conn.execute(products.select()).fetchone()
    if count is not None:
        return 0
    for p in data["products"]:
        conn.execute(insert(products).values(
            id=p["id"], name=p["name"], category=p["category"],
            grade=p["grade"], battery=p["battery"], price=p["price"],
            stock=p["stock"], description=p["description"], image=p["image"],
        ))
    return len(data["products"])


def init_db(engine) -> None:
    metadata.create_all(engine)
    with engine.begin() as conn:
        load_seed_data(conn)


ENGINE = get_engine()
