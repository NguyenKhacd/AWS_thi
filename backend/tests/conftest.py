"""A test database of its own, so running tests never changes real data."""
import pytest

from backend.app import db


@pytest.fixture()
def client(tmp_path):
    from fastapi.testclient import TestClient
    from backend.app import main as main_module

    engine = db.get_engine(tmp_path / "test.db")
    db.metadata.drop_all(engine)
    db.metadata.create_all(engine)
    with engine.begin() as conn:
        db.load_seed_data(conn)

    original = main_module.ENGINE
    main_module.ENGINE = engine
    for module in (main_module.products, main_module.orders, main_module.admin):
        module.ENGINE = engine
    # fresh app instance so init_db does not re-seed the real file
    from fastapi import FastAPI
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.staticfiles import StaticFiles
    app = FastAPI()
    app.add_middleware(CORSMiddleware, allow_origins=["*"],
                       allow_methods=["*"], allow_headers=["*"])
    app.mount("/seed", StaticFiles(directory=db.ROOT / "seed"), name="seed")
    app.include_router(main_module.products.router)
    app.include_router(main_module.orders.router)
    app.include_router(main_module.admin.router)
    with TestClient(app) as test_client:
        yield test_client
    main_module.ENGINE = original
