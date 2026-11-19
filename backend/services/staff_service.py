"""Business logic for airline staff use cases.

Every function takes `airline_name` from the staff session guard (the airline the
logged-in staff member works for). It is never read from the request, so a staff
member can only see or change their own airline's data.
"""
from datetime import date, datetime, timedelta

from sqlalchemy.exc import IntegrityError

from daos import airplane_dao, airport_dao, flight_dao, rates_dao, ticket_dao
from db import transaction
from utils import (
    AppError,
    day_end,
    day_start,
    fill_months,
    integrity_code,
    require_range,
)

DUPLICATE_KEY = 1062


# ---- flights -----------------------------------------------------------------
def list_flights(airline_name: str, start: date | None, end: date | None, source, destination) -> list[dict]:
    """Default (no dates given): the airline's flights for the next 30 days."""
    start_dt = day_start(start) if start else None
    end_dt = day_end(end) if end else None
    if start_dt is None and end_dt is None:
        start_dt = datetime.now()
        end_dt = start_dt + timedelta(days=30)
    with transaction() as conn:
        return flight_dao.list_for_airline(conn, airline_name, start_dt, end_dt, source, destination)


def flight_customers(airline_name: str, flight_num: str, departure_datetime: datetime) -> list[dict]:
    with transaction() as conn:
        return ticket_dao.list_customers_for_flight(conn, airline_name, flight_num, departure_datetime)


def create_flight(airline_name: str, data: dict) -> dict:
    if data["departure_datetime"] <= datetime.now():
        raise AppError("Departure must be in the future.", 400)
    try:
        with transaction() as conn:
            flight_dao.insert(conn, {**data, "airline_name": airline_name, "status": "on-time"})
    except IntegrityError as e:
        if integrity_code(e) == DUPLICATE_KEY:
            raise AppError("A flight with that number already departs at that time.", 409)
        raise AppError("Unknown airport, or that airplane does not belong to your airline.", 400)
    return {"flight_num": data["flight_num"], "departure_datetime": data["departure_datetime"]}


def change_status(airline_name: str, flight_num: str, departure_datetime: datetime, status: str) -> None:
    with transaction() as conn:
        changed = flight_dao.update_status(conn, airline_name, flight_num, departure_datetime, status)
    if changed == 0:
        raise AppError("Flight not found for your airline.", 404)


def summary(airline_name: str) -> dict:
    """Dashboard numbers: next 30 days of flights, delays/cancellations, this month's sales."""
    now = datetime.now()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    with transaction() as conn:
        return {
            "next_30_days": flight_dao.status_counts(conn, airline_name, now, now + timedelta(days=30)),
            "this_month": ticket_dao.sales_summary(conn, airline_name, month_start, now),
        }


# ---- airplanes / airports ----------------------------------------------------
def list_airplanes(airline_name: str) -> list[dict]:
    with transaction() as conn:
        return airplane_dao.list_for_airline(conn, airline_name)


def add_airplane(airline_name: str, data: dict) -> list[dict]:
    """Returns all of the airline's airplanes (the confirmation page)."""
    try:
        with transaction() as conn:
            airplane_dao.insert(conn, {**data, "airline_name": airline_name})
            return airplane_dao.list_for_airline(conn, airline_name)
    except IntegrityError:
        raise AppError("Your airline already has an airplane with that ID.", 409)


def list_airports() -> list[dict]:
    with transaction() as conn:
        return airport_dao.list_all(conn)


def add_airport(data: dict) -> None:
    try:
        with transaction() as conn:
            airport_dao.insert(conn, data)
    except IntegrityError:
        raise AppError("An airport with that name already exists.", 409)


# ---- ratings -----------------------------------------------------------------
def flight_ratings(airline_name: str) -> list[dict]:
    """Each rated flight with its average rating and every comment."""
    with transaction() as conn:
        flights = rates_dao.summary_for_airline(conn, airline_name)
        for f in flights:
            f["avg_rating"] = round(float(f["avg_rating"]), 2)
            f["ratings"] = rates_dao.list_for_flight(
                conn, airline_name, f["flight_num"], f["departure_datetime"]
            )
    return flights


# ---- customers ---------------------------------------------------------------
def frequent_customers(airline_name: str) -> dict:
    """Most frequent customer(s) over the last year (ties included) plus the full ranking."""
    with transaction() as conn:
        ranking = ticket_dao.top_customers(conn, airline_name, datetime.now() - timedelta(days=365))
    top = ranking[0]["tickets"] if ranking else 0
    return {"most_frequent": [r for r in ranking if r["tickets"] == top], "ranking": ranking}


def customer_flights(airline_name: str, customer_email: str) -> list[dict]:
    """Flights this customer has taken (already departed) on this airline only."""
    with transaction() as conn:
        return ticket_dao.list_for_customer(
            conn, customer_email, None, datetime.now(), None, None, airline_name
        )


# ---- reports -----------------------------------------------------------------
def sales_report(airline_name: str, start: date | None, end: date | None) -> dict:
    """Tickets sold (and revenue) in a range plus a month-by-month breakdown. Default: last year."""
    if start is None and end is None:
        end_dt = datetime.now()
        start_dt = end_dt - timedelta(days=365)
    else:
        start_dt, end_dt = require_range(start, end)
    with transaction() as conn:
        summary = ticket_dao.sales_summary(conn, airline_name, start_dt, end_dt)
        rows = ticket_dao.monthly_sales(conn, airline_name, start_dt, end_dt)
        destinations = ticket_dao.top_destinations(conn, airline_name, start_dt, end_dt, 5)
    return {
        **summary,
        "period": {"start": start_dt, "end": end_dt},
        "top_destinations": destinations,
        "monthly": fill_months(rows, start_dt, end_dt, {"tickets_sold": 0, "revenue": 0}),
    }


def revenue(airline_name: str) -> dict:
    """Revenue for the past 30 days and the past 365 days."""
    now = datetime.now()
    with transaction() as conn:
        return {
            "last_month": ticket_dao.sales_summary(conn, airline_name, now - timedelta(days=30), now),
            "last_year": ticket_dao.sales_summary(conn, airline_name, now - timedelta(days=365), now),
        }
