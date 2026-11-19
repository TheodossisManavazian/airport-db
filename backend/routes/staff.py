"""/api/staff: airline-staff-only endpoints.

Every route depends on require_staff and only touches user["airline_name"].
"""
from datetime import date, datetime

from fastapi import APIRouter, Depends, Query

import auth
from schemas import AirplaneIn, AirportIn, FlightIn, StatusIn
from services import staff_service

router = APIRouter(prefix="/api/staff", tags=["staff"])


def _blank_to_none(value: str | None) -> str | None:
    value = (value or "").strip()
    return value or None


# ---- dashboard ---------------------------------------------------------------
@router.get("/summary")
def summary(user: dict = Depends(auth.require_staff)):
    return staff_service.summary(user["airline_name"])


# ---- flights -----------------------------------------------------------------
@router.get("/flights")
def list_flights(
    start: date | None = None,
    end: date | None = None,
    source: str | None = Query(None, max_length=50),
    destination: str | None = Query(None, max_length=50),
    user: dict = Depends(auth.require_staff),
):
    return staff_service.list_flights(
        user["airline_name"], start, end, _blank_to_none(source), _blank_to_none(destination)
    )


@router.get("/flights/customers")
def flight_customers(
    flight_num: str = Query(min_length=1, max_length=10),
    departure_datetime: datetime = Query(),
    user: dict = Depends(auth.require_staff),
):
    return staff_service.flight_customers(user["airline_name"], flight_num, departure_datetime)


@router.post("/flights", status_code=201)
def create_flight(body: FlightIn, user: dict = Depends(auth.require_staff)):
    return staff_service.create_flight(user["airline_name"], body.model_dump())


@router.patch("/flights/status")
def change_status(body: StatusIn, user: dict = Depends(auth.require_staff)):
    staff_service.change_status(
        user["airline_name"], body.flight_num, body.departure_datetime, body.status
    )
    return {"message": "Status updated."}


# ---- airplanes / airports ----------------------------------------------------
@router.get("/airplanes")
def list_airplanes(user: dict = Depends(auth.require_staff)):
    return staff_service.list_airplanes(user["airline_name"])


@router.post("/airplanes", status_code=201)
def add_airplane(body: AirplaneIn, user: dict = Depends(auth.require_staff)):
    return staff_service.add_airplane(user["airline_name"], body.model_dump())


@router.get("/airports")
def list_airports(user: dict = Depends(auth.require_staff)):
    return staff_service.list_airports()


@router.post("/airports", status_code=201)
def add_airport(body: AirportIn, user: dict = Depends(auth.require_staff)):
    staff_service.add_airport(body.model_dump())
    return {"message": "Airport added."}


# ---- ratings / customers -----------------------------------------------------
@router.get("/ratings")
def flight_ratings(user: dict = Depends(auth.require_staff)):
    return staff_service.flight_ratings(user["airline_name"])


@router.get("/frequent-customers")
def frequent_customers(user: dict = Depends(auth.require_staff)):
    return staff_service.frequent_customers(user["airline_name"])


@router.get("/customer-flights")
def customer_flights(
    customer_email: str = Query(min_length=3, max_length=100),
    user: dict = Depends(auth.require_staff),
):
    return staff_service.customer_flights(user["airline_name"], customer_email)


# ---- reports -----------------------------------------------------------------
@router.get("/reports/sales")
def sales_report(
    start: date | None = None,
    end: date | None = None,
    user: dict = Depends(auth.require_staff),
):
    return staff_service.sales_report(user["airline_name"], start, end)


@router.get("/reports/revenue")
def revenue(user: dict = Depends(auth.require_staff)):
    return staff_service.revenue(user["airline_name"])
