"""DAO for table `airplane`."""
from sqlalchemy import text


def insert(conn, a: dict) -> None:
    sql = '''
        INSERT INTO airplane (airline_name, airplane_id, num_seats, manufacturer, age)
        VALUES (:airline_name, :airplane_id, :num_seats, :manufacturer, :age)
    '''
    conn.execute(text(sql), a)


def list_for_airline(conn, airline_name):
    sql = '''
        SELECT airplane_id, num_seats, manufacturer, age
        FROM airplane
        WHERE airline_name = :airline_name
        ORDER BY airplane_id
    '''
    rows = conn.execute(text(sql), {"airline_name": airline_name})
    return [dict(r) for r in rows.mappings()]
