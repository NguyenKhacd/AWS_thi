"""Business rules: shipping and stock. Single source of truth.

The backend computes every total; the frontend never does.
"""

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000

CATEGORIES = {"laptop", "dien-thoai", "may-tinh-bang", "phu-kien"}
GRADES = {"A", "B", "C", "Parts"}
NEEDS_BATTERY = {"laptop", "dien-thoai", "may-tinh-bang"}


def shipping_fee(subtotal: int) -> int:
    """Free from a 500,000 VND subtotal, otherwise 30,000 VND."""
    if subtotal < 0:
        raise ValueError("subtotal must not be negative")
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


def can_buy(stock: int, quantity: int) -> bool:
    """A line can be bought only when stock covers the quantity."""
    return quantity > 0 and stock >= quantity


def valid_phone(phone: str) -> bool:
    """Exactly 10 digits starting with 0."""
    return len(phone) == 10 and phone.isdigit() and phone.startswith("0")


def valid_email(email: str) -> bool:
    """Looks like name@domain.com."""
    if email.count("@") != 1:
        return False
    name, domain = email.split("@", 1)
    if not name or not domain or "." not in domain:
        return False
    return domain.rsplit(".", 1)[1].isalpha() and len(domain.rsplit(".", 1)[1]) >= 2


def valid_battery(category: str, battery: int | None) -> bool:
    """Battery 0-100 is required for laptops, phones and tablets."""
    if category in NEEDS_BATTERY:
        return battery is not None and 0 <= battery <= 100
    return battery is None or 0 <= battery <= 100
