"""DAO for table `flight`.

Listing queries return seats_sold + num_seats so the service can compute the
current price (base, or base * 1.25 at >= 60% full).
Optional filters: a NULL parameter means "don't filter on this". source /
destination match either the airport name or the city.
"""
from sqlalchemy import text


def search(conn, source, destination, depart_date):
    """Future flights, any airline. Public search."""
    sql = '''
        SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
               f.departure_airport, dep.city AS departure_city,
               f.arrival_airport,   arr.city AS arrival_city,
               f.base_price, f.status, f.airplane_id, ap.num_seats,
               (SELECT COUNT(*) FROM ticket t
                 WHERE t.airline_name = f.airline_name
                   AND t.flight_num = f.flight_num
                   AND t.departure_datetime = f.departure_datetime) AS seats_sold
        FROM flight f
        JOIN airport dep ON dep.name = f.departure_airport
        JOIN airport arr ON arr.name = f.arrival_airport
        JOIN airplane ap ON ap.airline_name = f.airline_name
                        AND ap.airplane_id  = f.airplane_id
        WHERE f.departure_datetime > NOW()
          AND (:source IS NULL OR dep.name = :source OR dep.city = :source)
          AND (:destination IS NULL OR arr.name = :destination OR arr.city = :destination)
          AND (:depart_date IS NULL OR DATE(f.departure_datetime) = :depart_date)
        ORDER BY f.departure_datetime
    '''
    rows = conn.execute(
        text(sql),
        {"source": source, "destination": destination, "depart_date": depart_date},
    )
    return [dict(r) for r in rows.mappings()]


def list_flight_numbers(conn, airline_name):
    """Distinct flight numbers an airline operates (for the status dropdown)."""
    sql = '''
        SELECT DISTINCT flight_num
        FROM flight
        WHERE airline_name = :airline_name
        ORDER BY flight_num
    '''
    rows = conn.execute(text(sql), {"airline_name": airline_name})
    return [r["flight_num"] for r in rows.mappings()]


def get_status(conn, airline_name, flight_num, on_date):
    """Flights matching airline + number, optionally departing or arriving on a date."""
    sql = '''
        SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
               f.departure_airport, dep.city AS departure_city,
               f.arrival_airport,   arr.city AS arrival_city,
               f.base_price, f.status, f.airplane_id, ap.num_seats,
               (SELECT COUNT(*) FROM ticket t
                 WHERE t.airline_name = f.airline_name
                   AND t.flight_num = f.flight_num
                   AND t.departure_datetime = f.departure_datetime) AS seats_sold
        FROM flight f
        JOIN airport dep ON dep.name = f.departure_airport
        JOIN airport arr ON arr.name = f.arrival_airport
        JOIN airplane ap ON ap.airline_name = f.airline_name
                        AND ap.airplane_id  = f.airplane_id
        WHERE f.airline_name = :airline_name
          AND f.flight_num = :flight_num
          AND (:on_date IS NULL OR DATE(f.departure_datetime) = :on_date
                                OR DATE(f.arrival_datetime) = :on_date)
        ORDER BY f.departure_datetime
    '''
    rows = conn.execute(
        text(sql),
        {"airline_name": airline_name, "flight_num": flight_num, "on_date": on_date},
    )
    return [dict(r) for r in rows.mappings()]


def list_for_airline(conn, airline_name, start, end, source, destination):
    """One airline's flights in a departure range (staff view)."""
    sql = '''
        SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
               f.departure_airport, dep.city AS departure_city,
               f.arrival_airport,   arr.city AS arrival_city,
               f.base_price, f.status, f.airplane_id, ap.num_seats,
               (SELECT COUNT(*) FROM ticket t
                 WHERE t.airline_name = f.airline_name
                   AND t.flight_num = f.flight_num
                   AND t.departure_datetime = f.departure_datetime) AS seats_sold
        FROM flight f
        JOIN airport dep ON dep.name = f.departure_airport
        JOIN airport arr ON arr.name = f.arrival_airport
        JOIN airplane ap ON ap.airline_name = f.airline_name
                        AND ap.airplane_id  = f.airplane_id
        WHERE f.airline_name = :airline_name
          AND (:source IS NULL OR dep.name = :source OR dep.city = :source)
          AND (:destination IS NULL OR arr.name = :destination OR arr.city = :destination)
          AND (:start IS NULL OR f.departure_datetime >= :start)
          AND (:end IS NULL OR f.departure_datetime <= :end)
        ORDER BY f.departure_datetime
    '''
    rows = conn.execute(
        text(sql),
        {
            "airline_name": airline_name,
            "start": start,
            "end": end,
            "source": source,
            "destination": destination,
        },
    )
    return [dict(r) for r in rows.mappings()]


def get_for_update(conn, airline_name, flight_num, departure_datetime):
    """Lock the flight row for the rest of the transaction (purchase).

    Locks only the flight row (FOR UPDATE OF f), not the shared airplane row.
    """
    sql = '''
        SELECT f.base_price, f.status, f.departure_datetime, ap.num_seats
        FROM flight f
        JOIN airplane ap ON ap.airline_name = f.airline_name
                        AND ap.airplane_id  = f.airplane_id
        WHERE f.airline_name = :airline_name
          AND f.flight_num = :flight_num
          AND f.departure_datetime = :departure_datetime
        FOR UPDATE OF f
    '''
    row = conn.execute(
        text(sql),
        {
            "airline_name": airline_name,
            "flight_num": flight_num,
            "departure_datetime": departure_datetime,
        },
    ).mappings().first()
    return dict(row) if row else None


def insert(conn, f: dict) -> None:
    sql = '''
        INSERT INTO flight
          (airline_name, flight_num, departure_datetime, departure_airport,
           arrival_airport, arrival_datetime, base_price, airplane_id, status)
        VALUES
          (:airline_name, :flight_num, :departure_datetime, :departure_airport,
           :arrival_airport, :arrival_datetime, :base_price, :airplane_id, :status)
    '''
    conn.execute(text(sql), f)


def update_status(conn, airline_name, flight_num, departure_datetime, status) -> int:
    """Returns the number of rows changed (0 = no such flight for that airline)."""
    sql = '''
        UPDATE flight
        SET status = :status
        WHERE airline_name = :airline_name
          AND flight_num = :flight_num
          AND departure_datetime = :departure_datetime
    '''
    result = conn.execute(
        text(sql),
        {
            "status": status,
            "airline_name": airline_name,
            "flight_num": flight_num,
            "departure_datetime": departure_datetime,
        },
    )
    return result.rowcount


def status_counts(conn, airline_name, start, end):
    """{flights, delayed_count, canceled_count} for one airline's flights departing in a range."""
    sql = '''
        SELECT COUNT(*) AS flights,
               COALESCE(SUM(status = 'delayed'), 0) AS delayed_count,
               COALESCE(SUM(status = 'canceled'), 0) AS canceled_count
        FROM flight
        WHERE airline_name = :airline_name
          AND departure_datetime >= :start
          AND departure_datetime <= :end
    '''
    row = conn.execute(
        text(sql), {"airline_name": airline_name, "start": start, "end": end}
    ).mappings().first()
    return {k: int(v) for k, v in row.items()}
