"""DAO for table `airport`."""
from sqlalchemy import text


def insert(conn, a: dict) -> None:
    sql = '''
        INSERT INTO airport (name, city, country, airport_type)
        VALUES (:name, :city, :country, :airport_type)
    '''
    conn.execute(text(sql), a)


def list_all(conn):
    """For the create-flight dropdowns."""
    sql = '''
        SELECT name, city, country, airport_type
        FROM airport
        ORDER BY name
    '''
    rows = conn.execute(text(sql))
    return [dict(r) for r in rows.mappings()]
