"""DAO for table `customer`."""
from sqlalchemy import text


def insert(conn, c: dict, password_hash: str) -> None:
    sql = '''
        INSERT INTO customer
          (email, password, name, building_num, street, city, state,
           phone_num, passport_num, passport_exp, passport_country, dob)
        VALUES
          (:email, :password, :name, :building_num, :street, :city, :state,
           :phone_num, :passport_num, :passport_exp, :passport_country, :dob)
    '''
    conn.execute(text(sql), {**c, "password": password_hash})


def get_by_credentials(conn, email: str, password_hash: str):
    sql = '''
        SELECT email, name
        FROM customer
        WHERE email = :email
          AND password = :password
    '''
    row = conn.execute(
        text(sql), {"email": email, "password": password_hash}
    ).mappings().first()
    return dict(row) if row else None


def get_by_email(conn, email: str):
    sql = '''
        SELECT email, name
        FROM customer
        WHERE email = :email
    '''
    row = conn.execute(text(sql), {"email": email}).mappings().first()
    return dict(row) if row else None
