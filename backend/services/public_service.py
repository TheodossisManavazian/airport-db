"""Business logic for pages anyone can see (no login)."""
from datetime import date

from daos import airline_dao, airport_dao, flight_dao
from db import transaction
from utils import AppError, current_price


def _with_price(flights: list[dict]) -> list[dict]:
    for f in flights:
        f["current_price"] = current_price(f["base_price"], f["seats_sold"], f["num_seats"])
        f["seats_left"] = f["num_seats"] - f["seats_sold"]
    return flights


def list_airlines() -> list[str]:
    with transaction() as conn:
        return airline_dao.list_all(conn)


def list_airports() -> list[dict]:
    with transaction() as conn:
        return airport_dao.list_all(conn)


def search_flights(source, destination, depart_date: date | None, return_date: date | None) -> dict:
    """One way, or round trip when return_date is given (two separate lists)."""
    if return_date is not None:
        if not (source and destination and depart_date):
            raise AppError("Round trip needs source, destination and both dates.", 400)
        if return_date < depart_date:
            raise AppError("Return date cannot be before departure date.", 400)

    with transaction() as conn:
        outbound = flight_dao.search(conn, source, destination, depart_date)
        result = {"outbound": _with_price(outbound), "return": None}
        if return_date is not None:
            back = flight_dao.search(conn, destination, source, return_date)
            result["return"] = _with_price(back)
    return result


def list_flight_numbers(airline_name: str) -> list[str]:
    with transaction() as conn:
        return flight_dao.list_flight_numbers(conn, airline_name)


def flight_status(airline_name: str, flight_num: str, on_date: date | None) -> list[dict]:
    with transaction() as conn:
        return flight_dao.get_status(conn, airline_name, flight_num, on_date)
