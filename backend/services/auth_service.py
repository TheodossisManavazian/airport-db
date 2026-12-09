"""Business logic for registration, login and identity lookup."""
from sqlalchemy.exc import IntegrityError

from daos import airline_dao, airline_staff_dao, customer_dao, staff_phone_dao
from db import transaction
from utils import AppError, hash_password


def register_customer(data: dict) -> None:
    try:
        with transaction() as conn:
            password = data.pop("password")
            customer_dao.insert(conn, data, hash_password(password))
    except IntegrityError:
        raise AppError("An account with that email already exists.", 409)


def register_staff(data: dict) -> None:
    # One transaction: raising inside it also rolls back the staff row.
    with transaction() as conn:
        if not airline_dao.exists(conn, data["airline_name"]):
            raise AppError("Unknown airline.", 400)
        try:
            airline_staff_dao.insert(conn, data, hash_password(data["password"]))
        except IntegrityError:
            raise AppError("That username is already taken.", 409)
        try:
            staff_phone_dao.insert_many(conn, data["username"], data["phone_nums"])
        except IntegrityError:
            raise AppError("Each phone number can only be entered once.", 409)


def login(role: str, username: str, password: str) -> dict:
    """Return the user dict on success, else raise AppError 401."""
    password_hash = hash_password(password)
    with transaction() as conn:
        if role == "customer":
            user = customer_dao.get_by_credentials(conn, username, password_hash)
        else:
            user = airline_staff_dao.get_by_credentials(conn, username, password_hash)
    if user is None:
        raise AppError("Invalid username or password.", 401)
    return user


def get_customer(email: str):
    with transaction() as conn:
        return customer_dao.get_by_email(conn, email)


def get_staff(username: str):
    with transaction() as conn:
        return airline_staff_dao.get_by_username(conn, username)
