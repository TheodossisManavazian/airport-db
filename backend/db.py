"""Database handle. Creates the engine and the transaction helper.

No SQL lives here. SQL is only written in daos/.
"""
import os
from contextlib import contextmanager

from sqlalchemy import create_engine

DATABASE_URL = os.getenv(
    "DATABASE_URL", "mysql+pymysql://root@localhost/airport_db"
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)


@contextmanager
def transaction():
    """One connection, one transaction. Commits on success, rolls back on error.

    Services open this and pass the connection to every DAO call, so several
    DAO calls can share a single transaction (e.g. purchase a ticket).
    """
    with engine.begin() as conn:
        yield conn
