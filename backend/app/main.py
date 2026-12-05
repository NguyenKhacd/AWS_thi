"""FastAPI app: JSON API plus the seed photos."""
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import ENGINE, ROOT, init_db
from .routes import admin, orders, products

app = FastAPI(title="Take Ownership")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db(ENGINE)

app.mount("/seed", StaticFiles(directory=ROOT / "seed"), name="seed")

app.include_router(products.router)
app.include_router(orders.router)
app.include_router(admin.router())


@app.get("/api/health")
def health():
    return {"status": "ok"}
