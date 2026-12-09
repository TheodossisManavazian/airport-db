"""Request bodies (Pydantic). Validation happens here, before any service runs."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


class LoginIn(BaseModel):
    role: Literal["customer", "staff"]
    username: str = Field(min_length=1, max_length=100)  # email for customers
    password: str = Field(min_length=1, max_length=100)


class RegisterIn(BaseModel):
    """Shared registration rules: trim text (not passwords), date of birth in the past."""

    @model_validator(mode="before")
    @classmethod
    def trim_text(cls, data):
        if not isinstance(data, dict):
            return data
        return {k: v.strip() if isinstance(v, str) and k != "password" else v for k, v in data.items()}

    @field_validator("dob", check_fields=False)
    @classmethod
    def dob_in_past(cls, dob: date) -> date:
        if dob >= date.today():
            raise ValueError("must be in the past.")
        return dob


class CustomerRegisterIn(RegisterIn):
    email: str = Field(min_length=3, max_length=100, pattern=r"^[^@\s]+@[^@\s]+$")
    password: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=100)
    building_num: str = Field(min_length=1, max_length=10)
    street: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=50)
    state: str = Field(min_length=1, max_length=50)
    phone_num: str = Field(min_length=1, max_length=20)
    passport_num: str = Field(min_length=1, max_length=20)
    passport_exp: date
    passport_country: str = Field(min_length=1, max_length=50)
    dob: date


class StaffRegisterIn(RegisterIn):
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=100)
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    dob: date
    email: str = Field(min_length=3, max_length=100, pattern=r"^[^@\s]+@[^@\s]+$")
    phone_nums: list[str] = Field(default_factory=list)
    airline_name: str = Field(min_length=1, max_length=50)


# ---- customer ----------------------------------------------------------------
from datetime import datetime  # noqa: E402


class PurchaseIn(BaseModel):
    airline_name: str = Field(min_length=1, max_length=50)
    flight_num: str = Field(min_length=1, max_length=10)
    departure_datetime: datetime
    card_type: Literal["credit", "debit"]
    card_number: str = Field(pattern=r"^\d{13,19}$")
    name_on_card: str = Field(min_length=1, max_length=100)
    card_expiration: date

    @model_validator(mode="after")
    def card_not_expired(self):
        if self.card_expiration < date.today():
            raise ValueError("Card is expired.")
        return self


class RatingIn(BaseModel):
    airline_name: str = Field(min_length=1, max_length=50)
    flight_num: str = Field(min_length=1, max_length=10)
    departure_datetime: datetime
    rating: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=500)


# ---- staff -------------------------------------------------------------------
class FlightIn(BaseModel):
    flight_num: str = Field(min_length=1, max_length=10)
    departure_datetime: datetime
    departure_airport: str = Field(min_length=1, max_length=50)
    arrival_airport: str = Field(min_length=1, max_length=50)
    arrival_datetime: datetime
    base_price: float = Field(ge=0, le=99999999)
    airplane_id: int = Field(gt=0)

    @model_validator(mode="after")
    def sane_flight(self):
        if self.departure_airport == self.arrival_airport:
            raise ValueError("Departure and arrival airports must differ.")
        if self.arrival_datetime <= self.departure_datetime:
            raise ValueError("Arrival must be after departure.")
        return self


class StatusIn(BaseModel):
    flight_num: str = Field(min_length=1, max_length=10)
    departure_datetime: datetime
    status: Literal["on-time", "delayed", "canceled"]


class AirplaneIn(BaseModel):
    airplane_id: int = Field(gt=0)
    num_seats: int = Field(gt=0, le=1000)
    manufacturer: str = Field(min_length=1, max_length=50)
    age: int = Field(ge=0, le=100)


class AirportIn(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    city: str = Field(min_length=1, max_length=50)
    country: str = Field(min_length=1, max_length=50)
    airport_type: Literal["domestic", "international", "both"]
