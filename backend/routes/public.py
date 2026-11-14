"""/api/public: anything visible without logging in."""
from datetime import date

from fastapi import APIRouter, Query

from services import public_service

router = APIRouter(prefix="/api/public", tags=["public"])


def _blank_to_none(value: str | None) -> str | None:
    value = (value or "").strip()
    return value or None


@router.get("/airlines")
def airlines():
    return public_service.list_airlines()


@router.get("/airports")
def airports():
    return public_service.list_airports()


@router.get("/flights")
def search_flights(
    source: str | None = Query(None, max_length=50),        # airport name or city
    destination: str | None = Query(None, max_length=50),   # airport name or city
    depart_date: date | None = None,
    return_date: date | None = None,                        # present = round trip
):
    return public_service.search_flights(
        _blank_to_none(source), _blank_to_none(destination), depart_date, return_date
    )


@router.get("/flight-numbers")
def flight_numbers(airline_name: str = Query(min_length=1, max_length=50)):
    return public_service.list_flight_numbers(airline_name)


@router.get("/flight-status")
def flight_status(
    airline_name: str = Query(min_length=1, max_length=50),
    flight_num: str = Query(min_length=1, max_length=10),
    on_date: date | None = None,                            # departure or arrival date
):
    return public_service.flight_status(airline_name, flight_num, on_date)
