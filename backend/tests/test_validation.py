"""Tests for required checkout fields, search and filters."""
CUSTOMER = {"name": "A", "phone": "0901234567",
            "email": "a@b.com", "address": "Hà Nội"}


def test_missing_customer_field_refuses_order(client):
    bad = dict(CUSTOMER, name="")
    resp = client.post("/api/orders", json={
        "customer": bad, "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert resp.status_code == 422


def test_bad_phone_refuses_order(client):
    resp = client.post("/api/orders", json={
        "customer": dict(CUSTOMER, phone="12345"),
        "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert resp.status_code == 422


def test_bad_email_refuses_order(client):
    resp = client.post("/api/orders", json={
        "customer": dict(CUSTOMER, email="nope"),
        "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert resp.status_code == 422


def test_home_shows_ten_devices(client):
    products = client.get("/api/products").json()
    assert len(products) == 10


def test_search_ignores_case(client):
    found = client.get("/api/products", params={"search": "MACBOOK"}).json()
    assert [p["id"] for p in found] == ["d01"]


def test_filter_by_category(client):
    found = client.get("/api/products", params={"category": "phu-kien"}).json()
    assert [p["id"] for p in found] == ["d09", "d10"]


def test_filter_by_grade(client):
    found = client.get("/api/products", params={"grade": "Parts"}).json()
    assert [p["id"] for p in found] == ["d06"]
