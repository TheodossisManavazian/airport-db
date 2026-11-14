"""Session helpers and the role guards used by every protected route.

Identity always comes from the server-side session, never from the request.
Guards re-check the database, so a deleted or tampered account loses access.
"""
from fastapi import Request

from services import auth_service
from utils import AppError


def start_session(request: Request, role: str, user: dict) -> None:
    request.session.clear()  # drop any old session before starting a new one
    request.session["role"] = role
    request.session["username"] = user["email"] if role == "customer" else user["username"]


def end_session(request: Request) -> None:
    request.session.clear()


def require_customer(request: Request) -> dict:
    if request.session.get("role") != "customer":
        raise AppError("Customer login required.", 401)
    user = auth_service.get_customer(request.session.get("username", ""))
    if user is None:
        raise AppError("Customer login required.", 401)
    return user


def require_staff(request: Request) -> dict:
    """Returns the staff row. user["airline_name"] is the only airline they may act on."""
    if request.session.get("role") != "staff":
        raise AppError("Airline staff login required.", 401)
    user = auth_service.get_staff(request.session.get("username", ""))
    if user is None:
        raise AppError("Airline staff login required.", 401)
    return user
