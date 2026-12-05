"""Reset the database to the sample data and delete every order."""
from .app import db


def main():
    if db.DB_PATH.exists():
        db.DB_PATH.unlink()
    engine = db.get_engine()
    db.init_db(engine)
    with engine.connect() as conn:
        count = conn.execute(db.products.select().count()).scalar()
    print(f"Seeded {count} products, all orders deleted.")


if __name__ == "__main__":
    main()
