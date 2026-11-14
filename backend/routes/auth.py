"""/api/auth: register, login, logout, who am I."""
from fastapi import APIRouter, Request

import auth
from schemas import CustomerRegisterIn, LoginIn, StaffRegisterIn
from services import auth_service
from utils import AppError

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register/customer", status_code=201)
def register_customer(body: CustomerRegisterIn):
    auth_service.register_customer(body.model_dump())
    return {"message": "Registered."}


@router.post("/register/staff", status_code=201)
def register_staff(body: StaffRegisterIn):
    auth_service.register_staff(body.model_dump())
    return {"message": "Registered."}


@router.post("/login")
def login(body: LoginIn, request: Request):
    user = auth_service.login(body.role, body.username, body.password)
    auth.start_session(request, body.role, user)
    return {"role": body.role, "user": user}


@router.post("/logout")
def logout(request: Request):
    auth.end_session(request)
    return {"message": "Goodbye."}


@router.get("/me")
def me(request: Request):
    role = request.session.get("role")
    if role == "customer":
        return {"role": role, "user": auth.require_customer(request)}
    if role == "staff":
        return {"role": role, "user": auth.require_staff(request)}
    raise AppError("Not logged in.", 401)
