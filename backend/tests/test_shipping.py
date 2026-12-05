"""Tests for the shipping rule."""
from backend.app import rules


def test_shipping_30000_below_500k():
    assert rules.shipping_fee(499_000) == 30_000


def test_shipping_free_from_500k():
    assert rules.shipping_fee(500_000) == 0


def test_shipping_free_above_500k():
    assert rules.shipping_fee(14_900_000) == 0


def test_shipping_zero_subtotal():
    assert rules.shipping_fee(0) == 30_000


def test_order_total_includes_shipping(client):
    # sạc USB-C 190.000 ₫ x1 -> subtotal 190.000, ship 30.000
    resp = client.post("/api/orders", json={
        "customer": {"name": "A", "phone": "0901234567",
                     "email": "a@b.com", "address": "Hà Nội"},
        "lines": [{"product_id": "d09", "quantity": 1}],
    })
    assert resp.status_code == 201
    body = resp.json()
    assert body["shipping_fee"] == 30_000
    assert body["total"] == 220_000


def test_free_shipping_when_subtotal_reaches_500k(client):
    # sạc USB-C 190.000 ₫ x3 -> subtotal 570.000, ship 0
    resp = client.post("/api/orders", json={
        "customer": {"name": "A", "phone": "0901234567",
                     "email": "a@b.com", "address": "Hà Nội"},
        "lines": [{"product_id": "d09", "quantity": 3}],
    })
    assert resp.status_code == 201
    body = resp.json()
    assert body["shipping_fee"] == 0
    assert body["total"] == 570_000
