"""Small shared helpers."""
import hashlib


class AppError(Exception):
    """Business-rule error. main.py turns it into a JSON error response."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def hash_password(password: str) -> str:
    # Spec requires md5. MySQL 26.x has no MD5() function, so hash in Python.
    return hashlib.md5(password.encode()).hexdigest()


def blank_to_none(value: str | None) -> str | None:
    """Empty search boxes mean "no filter"."""
    value = (value or "").strip()
    return value or None


def current_price(base_price, seats_sold: int, num_seats: int):
    """Base price, plus 25% once 60% or more of the seats are sold."""
    from decimal import ROUND_HALF_UP, Decimal

    price = Decimal(base_price)
    if num_seats > 0 and seats_sold * 100 >= num_seats * 60:
        price = price * Decimal("1.25")
    return price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


# ---- dates / ranges ---------------------------------------------------------
from datetime import date, datetime, time


def day_start(d: date) -> datetime:
    return datetime.combine(d, time.min)


def day_end(d: date) -> datetime:
    return datetime.combine(d, time.max.replace(microsecond=0))


def month_labels(start: datetime, end: datetime) -> list[str]:
    """['YYYY-MM', ...] for every month from start's month to end's month."""
    labels, y, m = [], start.year, start.month
    while (y, m) <= (end.year, end.month):
        labels.append(f"{y:04d}-{m:02d}")
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return labels


def fill_months(rows: list[dict], start: datetime, end: datetime, zero: dict) -> list[dict]:
    """One entry per month in the range; months with no rows get the `zero` values."""
    by_month = {r["month"]: r for r in rows}
    return [by_month.get(label, {"month": label, **zero}) for label in month_labels(start, end)]


def months_ago_start(now: datetime, months: int) -> datetime:
    """First moment of the month `months` months before now's month."""
    y, m = now.year, now.month - months
    while m < 1:
        y, m = y - 1, m + 12
    return datetime(y, m, 1)


def require_range(start: date | None, end: date | None) -> tuple[datetime, datetime]:
    if start is None or end is None:
        raise AppError("Provide both a start date and an end date.", 400)
    if end < start:
        raise AppError("End date cannot be before start date.", 400)
    return day_start(start), day_end(end)


def integrity_code(exc) -> int:
    """MySQL error number behind a SQLAlchemy IntegrityError (1062 duplicate, 1452 bad FK)."""
    try:
        return exc.orig.args[0]
    except (AttributeError, IndexError):
        return 0
