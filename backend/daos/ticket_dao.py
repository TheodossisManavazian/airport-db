"""DAO for table `ticket`.

Tickets are never deleted. Cancelling sets canceled_datetime, so purchase history
is kept (a customer who cancels and buys again has two rows). An ACTIVE ticket has
canceled_datetime IS NULL; every count, list and total below only uses active tickets,
so a canceled ticket frees its seat and drops out of spending and sales.
"""
from sqlalchemy import text


def count_for_flight(conn, airline_name, flight_num, departure_datetime) -> int:
    sql = '''
        SELECT COUNT(*)
        FROM ticket
        WHERE airline_name = :airline_name
          AND flight_num = :flight_num
          AND departure_datetime = :departure_datetime
          AND canceled_datetime IS NULL
    '''
    return conn.execute(
        text(sql),
        {
            "airline_name": airline_name,
            "flight_num": flight_num,
            "departure_datetime": departure_datetime,
        },
    ).scalar()


def insert(conn, t: dict) -> int:
    """Returns the new ticket_id."""
    sql = '''
        INSERT INTO ticket
          (airline_name, flight_num, departure_datetime, customer_email,
           sold_price, card_type, card_number, name_on_card, card_expiration,
           purchase_datetime)
        VALUES
          (:airline_name, :flight_num, :departure_datetime, :customer_email,
           :sold_price, :card_type, :card_number, :name_on_card, :card_expiration,
           NOW())
    '''
    result = conn.execute(text(sql), t)
    return result.lastrowid


def get_owned(conn, ticket_id, customer_email):
    """The ticket plus its flight's departure time, only if this customer owns it."""
    sql = '''
        SELECT t.ticket_id, f.departure_datetime
        FROM ticket t
        JOIN flight f ON f.airline_name = t.airline_name
                     AND f.flight_num = t.flight_num
                     AND f.departure_datetime = t.departure_datetime
        WHERE t.ticket_id = :ticket_id
          AND t.customer_email = :customer_email
          AND t.canceled_datetime IS NULL
    '''
    row = conn.execute(
        text(sql), {"ticket_id": ticket_id, "customer_email": customer_email}
    ).mappings().first()
    return dict(row) if row else None


def cancel(conn, ticket_id, customer_email) -> int:
    """Mark the ticket canceled (row kept for history). Returns rows changed."""
    sql = '''
        UPDATE ticket
        SET canceled_datetime = NOW()
        WHERE ticket_id = :ticket_id
          AND customer_email = :customer_email
          AND canceled_datetime IS NULL
    '''
    result = conn.execute(
        text(sql), {"ticket_id": ticket_id, "customer_email": customer_email}
    )
    return result.rowcount


def list_for_customer(conn, customer_email, start, end, source, destination, airline_name):
    """A customer's tickets with flight info and their rating, if any.

    All filters optional (NULL = no filter). Staff reuse this with airline_name
    set to list the flights a customer took on that airline.
    """
    sql = '''
        SELECT t.ticket_id, t.sold_price, t.purchase_datetime,
               f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
               f.departure_airport, dep.city AS departure_city,
               f.arrival_airport,   arr.city AS arrival_city,
               f.status, r.rating, r.comment
        FROM ticket t
        JOIN flight f ON f.airline_name = t.airline_name
                     AND f.flight_num = t.flight_num
                     AND f.departure_datetime = t.departure_datetime
        JOIN airport dep ON dep.name = f.departure_airport
        JOIN airport arr ON arr.name = f.arrival_airport
        LEFT JOIN rates r ON r.customer_email = t.customer_email
                         AND r.airline_name = t.airline_name
                         AND r.flight_num = t.flight_num
                         AND r.departure_datetime = t.departure_datetime
        WHERE t.customer_email = :customer_email
          AND t.canceled_datetime IS NULL
          AND (:airline_name IS NULL OR f.airline_name = :airline_name)
          AND (:start IS NULL OR f.departure_datetime >= :start)
          AND (:end IS NULL OR f.departure_datetime <= :end)
          AND (:source IS NULL OR dep.name = :source OR dep.city = :source)
          AND (:destination IS NULL OR arr.name = :destination OR arr.city = :destination)
        ORDER BY f.departure_datetime
    '''
    rows = conn.execute(
        text(sql),
        {
            "customer_email": customer_email,
            "airline_name": airline_name,
            "start": start,
            "end": end,
            "source": source,
            "destination": destination,
        },
    )
    return [dict(r) for r in rows.mappings()]


def has_taken(conn, customer_email, airline_name, flight_num, departure_datetime) -> bool:
    """True if the customer holds a ticket on this flight and it has already landed."""
    sql = '''
        SELECT t.ticket_id
        FROM ticket t
        JOIN flight f ON f.airline_name = t.airline_name
                     AND f.flight_num = t.flight_num
                     AND f.departure_datetime = t.departure_datetime
        WHERE t.customer_email = :customer_email
          AND t.airline_name = :airline_name
          AND t.flight_num = :flight_num
          AND t.departure_datetime = :departure_datetime
          AND t.canceled_datetime IS NULL
          AND f.arrival_datetime < NOW()
        LIMIT 1
    '''
    row = conn.execute(
        text(sql),
        {
            "customer_email": customer_email,
            "airline_name": airline_name,
            "flight_num": flight_num,
            "departure_datetime": departure_datetime,
        },
    ).first()
    return row is not None


def list_customers_for_flight(conn, airline_name, flight_num, departure_datetime):
    sql = '''
        SELECT c.email, c.name, t.ticket_id
        FROM ticket t
        JOIN customer c ON c.email = t.customer_email
        WHERE t.airline_name = :airline_name
          AND t.flight_num = :flight_num
          AND t.departure_datetime = :departure_datetime
          AND t.canceled_datetime IS NULL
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


def total_spent(conn, customer_email, start, end):
    sql = '''
        SELECT COALESCE(SUM(sold_price), 0)
        FROM ticket
        WHERE customer_email = :customer_email
          AND canceled_datetime IS NULL
          AND purchase_datetime >= :start
          AND purchase_datetime <= :end
    '''
    return conn.execute(
        text(sql), {"customer_email": customer_email, "start": start, "end": end}
    ).scalar()


def monthly_spent(conn, customer_email, start, end):
    """[{month: 'YYYY-MM', total}] for months that have purchases (service fills gaps)."""
    sql = '''
        SELECT DATE_FORMAT(purchase_datetime, '%Y-%m') AS month,
               SUM(sold_price) AS total
        FROM ticket
        WHERE customer_email = :customer_email
          AND canceled_datetime IS NULL
          AND purchase_datetime >= :start
          AND purchase_datetime <= :end
        GROUP BY month
        ORDER BY month
    '''
    rows = conn.execute(
        text(sql), {"customer_email": customer_email, "start": start, "end": end}
    )
    return [dict(r) for r in rows.mappings()]


def top_customers(conn, airline_name, since):
    """Customers ranked by tickets bought on this airline since a date."""
    sql = '''
        SELECT c.email, c.name, COUNT(*) AS tickets
        FROM ticket t
        JOIN customer c ON c.email = t.customer_email
        WHERE t.airline_name = :airline_name
          AND t.canceled_datetime IS NULL
          AND t.purchase_datetime >= :since
        GROUP BY c.email, c.name
        ORDER BY tickets DESC, c.name
    '''
    rows = conn.execute(text(sql), {"airline_name": airline_name, "since": since})
    return [dict(r) for r in rows.mappings()]


def sales_summary(conn, airline_name, start, end):
    """{tickets_sold, revenue} for purchases in a range. Used by reports + revenue."""
    sql = '''
        SELECT COUNT(*) AS tickets_sold,
               COALESCE(SUM(sold_price), 0) AS revenue
        FROM ticket
        WHERE airline_name = :airline_name
          AND canceled_datetime IS NULL
          AND purchase_datetime >= :start
          AND purchase_datetime <= :end
    '''
    row = conn.execute(
        text(sql), {"airline_name": airline_name, "start": start, "end": end}
    ).mappings().first()
    return dict(row)


def top_destinations(conn, airline_name, start, end, limit):
    """Most popular arrival airports by tickets purchased in a range."""
    sql = '''
        SELECT f.arrival_airport AS airport, arr.city AS city, COUNT(*) AS tickets
        FROM ticket t
        JOIN flight f ON f.airline_name = t.airline_name
                     AND f.flight_num = t.flight_num
                     AND f.departure_datetime = t.departure_datetime
        JOIN airport arr ON arr.name = f.arrival_airport
        WHERE t.airline_name = :airline_name
          AND t.canceled_datetime IS NULL
          AND t.purchase_datetime >= :start
          AND t.purchase_datetime <= :end
        GROUP BY f.arrival_airport, arr.city
        ORDER BY tickets DESC, f.arrival_airport
        LIMIT :limit
    '''
    rows = conn.execute(
        text(sql),
        {"airline_name": airline_name, "start": start, "end": end, "limit": limit},
    )
    return [dict(r) for r in rows.mappings()]


def monthly_sales(conn, airline_name, start, end):
    sql = '''
        SELECT DATE_FORMAT(purchase_datetime, '%Y-%m') AS month,
               COUNT(*) AS tickets_sold,
               SUM(sold_price) AS revenue
        FROM ticket
        WHERE airline_name = :airline_name
          AND canceled_datetime IS NULL
          AND purchase_datetime >= :start
          AND purchase_datetime <= :end
        GROUP BY month
        ORDER BY month
    '''
    rows = conn.execute(
        text(sql), {"airline_name": airline_name, "start": start, "end": end}
    )
    return [dict(r) for r in rows.mappings()]
