"""Tests for the stock rule."""
CUSTOMER = {"name": "A", "phone": "0901234567",
            "email": "a@b.com", "address": "Hà Nội"}


def test_sold_out_cannot_be_bought(client):
    # d03 Dell XPS 13 seed stock 0
    resp = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "lines": [{"product_id": "d03", "quantity": 1}],
    })
    assert resp.status_code == 409


def test_more_than_stock_cannot_be_bought(client):
    # d01 MacBook Air M1 seed stock 4
    resp = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "lines": [{"product_id": "d01", "quantity": 5}],
    })
    assert resp.status_code == 409


def test_placing_order_lowers_stock(client):
    resp = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "lines": [{"product_id": "d01", "quantity": 2}],
    })
    assert resp.status_code == 201
    detail = client.get("/api/products/d01").json()
    assert detail["stock"] == 2


def test_zero_quantity_rejected(client):
    resp = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "lines": [{"product_id": "d01", "quantity": 0}],
    })
    assert resp.status_code == 409


def test_cancelled_order_restocks(client):
    resp = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "lines": [{"product_id": "d01", "quantity": 3}],
    })
    order_id = resp.json()["id"]
    assert client.get("/api/products/d01").json()["stock"] == 1

    patch = client.patch(
        f"/api/admin/orders/{order_id}/status", params={"status": "Cancelled"}
    )
    assert patch.status_code == 200
    assert client.get("/api/products/d01").json()["stock"] == 4
