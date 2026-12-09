"""/api/customer: customer-only endpoints.

Flight search is the public endpoint (/api/public/flights), which a logged-in
customer uses too. Every route here depends on require_customer.
"""
from datetime import date

from fastapi import APIRouter, Depends, Query

import auth
from schemas import PurchaseIn, RatingIn
from services import customer_service
from utils import blank_to_none

router = APIRouter(prefix="/api/customer", tags=["customer"])


@router.get("/flights")
def my_flights(
    start: date | None = None,
    end: date | None = None,
    source: str | None = Query(None, max_length=50),
    destination: str | None = Query(None, max_length=50),
    user: dict = Depends(auth.require_customer),
):
    return customer_service.my_flights(
        user["email"], start, end, blank_to_none(source), blank_to_none(destination)
    )


@router.post("/tickets", status_code=201)
def purchase(body: PurchaseIn, user: dict = Depends(auth.require_customer)):
    return customer_service.purchase(user["email"], body.model_dump())


@router.delete("/tickets/{ticket_id}")
def cancel(ticket_id: int, user: dict = Depends(auth.require_customer)):
    customer_service.cancel(user["email"], ticket_id)
    return {"message": "Ticket canceled."}


@router.post("/ratings")
def rate(body: RatingIn, user: dict = Depends(auth.require_customer)):
    customer_service.rate(user["email"], body.model_dump())
    return {"message": "Thanks for your feedback."}


@router.get("/spending")
def spending(
    start: date | None = None,
    end: date | None = None,
    user: dict = Depends(auth.require_customer),
):
    return customer_service.spending(user["email"], start, end)
