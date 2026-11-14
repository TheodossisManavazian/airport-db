"""DAO for table `rates` (customer ratings of flights)."""
from sqlalchemy import text


def upsert(conn, r: dict) -> None:
    """Insert a rating, or overwrite the customer's earlier rating of the same flight."""
    sql = '''
        INSERT INTO rates
          (customer_email, airline_name, flight_num, departure_datetime, rating, comment)
        VALUES
          (:customer_email, :airline_name, :flight_num, :departure_datetime, :rating, :comment)
        AS new
        ON DUPLICATE KEY UPDATE rating = new.rating, comment = new.comment
    '''
    conn.execute(text(sql), r)


def summary_for_airline(conn, airline_name):
    """Average rating and count for each rated flight of the airline."""
    sql = '''
        SELECT flight_num, departure_datetime,
               AVG(rating) AS avg_rating,
               COUNT(*) AS num_ratings
        FROM rates
        WHERE airline_name = :airline_name
        GROUP BY flight_num, departure_datetime
        ORDER BY departure_datetime
    '''
    rows = conn.execute(text(sql), {"airline_name": airline_name})
    return [dict(r) for r in rows.mappings()]


def list_for_flight(conn, airline_name, flight_num, departure_datetime):
    sql = '''
        SELECT c.name, r.rating, r.comment
        FROM rates r
        JOIN customer c ON c.email = r.customer_email
        WHERE r.airline_name = :airline_name
          AND r.flight_num = :flight_num
          AND r.departure_datetime = :departure_datetime
        ORDER BY c.name
    '''
    rows = conn.execute(
        text(sql),
        {
            "airline_name": airline_name,
            "flight_num": flight_num,
            "departure_datetime": departure_datetime,
        },
    )
    return [dict(r) for r in rows.mappings()]
