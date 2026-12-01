"""Business logic for customer use cases.

Every function takes the customer's email from the session guard, never from
the request body.
"""
from datetime import date, datetime, timedelta

from daos import flight_dao, rates_dao, ticket_dao
from db import transaction
from utils import (
    AppError,
    current_price,
    day_end,
    day_start,
    fill_months,
    months_ago_start,
    require_range,
)


def my_flights(email: str, start: date | None, end: date | None, source, destination) -> list[dict]:
    """Default (no dates given): future flights only."""
    start_dt = day_start(start) if start else None
    end_dt = day_end(end) if end else None
    if start_dt is None and end_dt is None:
        start_dt = datetime.now()
    with transaction() as conn:
        return ticket_dao.list_for_customer(conn, email, start_dt, end_dt, source, destination, None)


def purchase(email: str, data: dict) -> dict:
    """Buy one ticket. The flight row is locked so two buyers can't take the last seat."""
    now = datetime.now()
    with transaction() as conn:
        flight = flight_dao.get_for_update(
            conn, data["airline_name"], data["flight_num"], data["departure_datetime"]
        )
        if flight is None:
            raise AppError("Flight not found.", 404)
        if flight["status"] == "canceled":
            raise AppError("This flight has been canceled.", 400)
        if flight["departure_datetime"] <= now:
            raise AppError("This flight has already departed.", 400)

        sold = ticket_dao.count_for_flight(
            conn, data["airline_name"], data["flight_num"], data["departure_datetime"]
        )
        if sold >= flight["num_seats"]:
            raise AppError("This flight is sold out.", 409)

        price = current_price(flight["base_price"], sold, flight["num_seats"])
        ticket_id = ticket_dao.insert(
            conn,
            {
                "airline_name": data["airline_name"],
                "flight_num": data["flight_num"],
                "departure_datetime": data["departure_datetime"],
                "customer_email": email,
                "sold_price": price,
                "card_type": data["card_type"],
                "card_number": data["card_number"],
                "name_on_card": data["name_on_card"],
                "card_expiration": data["card_expiration"],
            },
        )
    return {"ticket_id": ticket_id, "sold_price": price}


def cancel(email: str, ticket_id: int) -> None:
    """Cancel only if the flight is more than 24 hours away. The ticket row is kept
    (marked canceled) so purchase history survives; the seat is freed."""
    with transaction() as conn:
        ticket = ticket_dao.get_owned(conn, ticket_id, email)
        if ticket is None:
            raise AppError("Ticket not found.", 404)
        if ticket["departure_datetime"] - datetime.now() <= timedelta(hours=24):
            raise AppError("Tickets can only be canceled more than 24 hours before departure.", 400)
        ticket_dao.cancel(conn, ticket_id, email)


def rate(email: str, data: dict) -> None:
    """Rate (or re-rate) a flight the customer has already taken."""
    with transaction() as conn:
        if not ticket_dao.has_taken(
            conn, email, data["airline_name"], data["flight_num"], data["departure_datetime"]
        ):
            raise AppError("You can only rate flights you have already taken.", 403)
        rates_dao.upsert(conn, {**data, "customer_email": email})


def spending(email: str, start: date | None, end: date | None) -> dict:
    """No dates: total for the past year + month-by-month for the last 6 months.
    With a date range: total and month-by-month inside that range."""
    now = datetime.now()
    if start is None and end is None:
        total_start, total_end = now - timedelta(days=365), now
        month_start, month_end = months_ago_start(now, 5), now
    else:
        total_start, total_end = require_range(start, end)
        month_start, month_end = total_start, total_end

    with transaction() as conn:
        total = ticket_dao.total_spent(conn, email, total_start, total_end)
        rows = ticket_dao.monthly_spent(conn, email, month_start, month_end)

    return {
        "total": total,
        "total_period": {"start": total_start, "end": total_end},
        "monthly": fill_months(rows, month_start, month_end, {"total": 0}),
        "monthly_period": {"start": month_start, "end": month_end},
    }
