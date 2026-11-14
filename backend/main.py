"""App entry point. Wires middleware, error handling and the route files.

Run:  uvicorn main:app --reload --port 8000
"""
import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware

from routes import auth, customer, public, staff
from utils import AppError

app = FastAPI(title="Air Ticket Reservation System")

app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SESSION_SECRET", "dev-only-change-me"),
    same_site="lax",
    https_only=False,
    max_age=60 * 60 * 8,
)


@app.exception_handler(AppError)
def app_error_handler(request: Request, exc: AppError):
    return JSONResponse({"detail": exc.message}, status_code=exc.status_code)


app.include_router(public.router)
app.include_router(auth.router)
app.include_router(customer.router)
app.include_router(staff.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


# Demo mode: serve the built React app (frontend/dist) from this same server.
# In dev, run `npm run dev` instead and Vite proxies /api here.
DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path.startswith("api/"):
            raise AppError("Not found.", 404)
        file = (DIST / path).resolve()
        if path and file.is_file() and DIST in file.parents:
            return FileResponse(file)
        return FileResponse(DIST / "index.html")  # client-side routes
