"""DAO for table `airline_staff`."""
from sqlalchemy import text


def insert(conn, s: dict, password_hash: str) -> None:
    sql = '''
        INSERT INTO airline_staff
          (username, password, first_name, last_name, dob, email, airline_name)
        VALUES
          (:username, :password, :first_name, :last_name, :dob, :email, :airline_name)
    '''
    conn.execute(text(sql), {**s, "password": password_hash})


def get_by_credentials(conn, username: str, password_hash: str):
    sql = '''
        SELECT username, first_name, last_name, airline_name
        FROM airline_staff
        WHERE username = :username
          AND password = :password
    '''
    row = conn.execute(
        text(sql), {"username": username, "password": password_hash}
    ).mappings().first()
    return dict(row) if row else None


def get_by_username(conn, username: str):
    sql = '''
        SELECT username, first_name, last_name, airline_name
        FROM airline_staff
        WHERE username = :username
    '''
    row = conn.execute(text(sql), {"username": username}).mappings().first()
    return dict(row) if row else None
