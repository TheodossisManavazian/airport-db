# Use Cases and Queries

tm3098 CS-GY 6083 Final Project -- Air Ticket Reservation System.

Below I listed each use case, the API endpoint associated with it, and the SQL it runs. The SQL is copied directly from `backend/daos/`. 

## How every request works

- Flow: routes live in (`backend/routes/`), they call a service in (`backend/services/`), which calls a DAO (`backend/daos/`). Only DAOs contain SQL and interact with the database directly.

- All queries are parameterized. Ex: values such as `:email`

- Each service call runs in a transaction that commits on success and rolls back on error.

***see `FILES.md` for more info about how the repo is organized.***

## Session check (every logged-in use case)

Login stores the role and username in a session cookie. Before each customer or staff endpoint, the server checks the role and looks the user up again.

Customer:

`customer_dao.get_by_email`

```sql
SELECT email, name
FROM customer
WHERE email = :email;
```

Airline staff:

`airline_staff_dao.get_by_username`

```sql
SELECT username, first_name, last_name, airline_name
FROM airline_staff
WHERE username = :username;
```

# Public use cases

## P1. Search for future flights

The public use cases P1 and P2 are available to everyone. Logged-in customers reach them on the Search & Buy page, and airline staff through the Home tab.

Page: Home. Endpoint: `GET /api/public/flights`. Logged-in customers use the same endpoint from Search & Buy.

Returns flights that have not departed, filtered by source, destination and date. The query matches source and destination against airport name or city. For a round trip the query runs twice, the second time with source and destination swapped and the return date. `seats_sold` is used to compute the current price: base price, or base price x 1.25 once 60% of seats are sold.

`flight_dao.search`

```sql
SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
       f.departure_airport, dep.city AS departure_city,
       f.arrival_airport,   arr.city AS arrival_city,
       f.base_price, f.status, f.airplane_id, ap.num_seats,
       (SELECT COUNT(*) FROM ticket t
         WHERE t.airline_name = f.airline_name
           AND t.flight_num = f.flight_num
           AND t.departure_datetime = f.departure_datetime
           AND t.canceled_datetime IS NULL) AS seats_sold
FROM flight f
JOIN airport dep ON dep.name = f.departure_airport
JOIN airport arr ON arr.name = f.arrival_airport
JOIN airplane ap ON ap.airline_name = f.airline_name
                AND ap.airplane_id  = f.airplane_id
WHERE f.departure_datetime > NOW()
  AND (:source IS NULL OR dep.name = :source OR dep.city = :source)
  AND (:destination IS NULL OR arr.name = :destination OR arr.city = :destination)
  AND (:depart_date IS NULL OR DATE(f.departure_datetime) = :depart_date)
ORDER BY f.departure_datetime;
```

The source and destination dropdowns offer both cities and airports. Both are filled by the query below:

`airport_dao.list_all`

```sql
SELECT name, city, country, airport_type
FROM airport
ORDER BY name;
```

## P2. View flight status

Page: Home. Endpoint: `GET /api/public/flight-status`.

Looks up a flight by airline and flight number, departure or arrival date are optional fields.

`flight_dao.get_status`

```sql
SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
       f.departure_airport, dep.city AS departure_city,
       f.arrival_airport,   arr.city AS arrival_city,
       f.status
FROM flight f
JOIN airport dep ON dep.name = f.departure_airport
JOIN airport arr ON arr.name = f.arrival_airport
WHERE f.airline_name = :airline_name
  AND f.flight_num = :flight_num
  AND (:on_date IS NULL OR DATE(f.departure_datetime) = :on_date
                        OR DATE(f.arrival_datetime) = :on_date)
ORDER BY f.departure_datetime;
```

The airline dropdown is filled by:

`airline_dao.list_all`

```sql
SELECT name
FROM airline
ORDER BY name;
```

## P3. Register as a customer

Page: Register. Endpoint: `POST /api/auth/register/customer`.

The password is hashed with MD5 in Python before it is stored. A duplicate email violates the primary key and returns an error.

Before the insert, the server trims surrounding spaces from text fields (not the password) and requires a date of birth in the past.

`customer_dao.insert`

```sql
INSERT INTO customer
  (email, password, name, building_num, street, city, state,
   phone_num, passport_num, passport_exp, passport_country, dob)
VALUES
  (:email, :password, :name, :building_num, :street, :city, :state,
   :phone_num, :passport_num, :passport_exp, :passport_country, :dob);
```

## P4. Register as airline staff

Page: Register. Endpoint: `POST /api/auth/register/staff`.

In one transaction: check that the airline exists, insert the staff member, then insert one row per phone number.

Before the insert, the server trims surrounding spaces from text fields (not the password) and requires a date of birth in the past.

`airline_dao.exists`

```sql
SELECT name
FROM airline
WHERE name = :name;
```

`airline_staff_dao.insert`

```sql
INSERT INTO airline_staff
  (username, password, first_name, last_name, dob, email, airline_name)
VALUES
  (:username, :password, :first_name, :last_name, :dob, :email, :airline_name);
```

`staff_phone_dao.insert_many`

```sql
INSERT INTO staff_phone (username, phone_num)
VALUES (:username, :phone_num);
```

## P5. Log in

Page: Login. Endpoint: `POST /api/auth/login`.

The submitted password is hashed with MD5 and compared with the stored hash. On success a session starts and the user goes to the home page for their role. Otherwise an error message is shown.

Customer (username is the email):

`customer_dao.get_by_credentials`

```sql
SELECT email, name
FROM customer
WHERE email = :email
  AND password = :password;
```

Airline staff:

`airline_staff_dao.get_by_credentials`

```sql
SELECT username, first_name, last_name, airline_name
FROM airline_staff
WHERE username = :username
  AND password = :password;
```

# Customer use cases

## C1. View my flights

Page: My Flights (customer home). Endpoint: `GET /api/customer/flights`.

Lists the customer's active tickets with flight details and any rating they gave. With no dates entered, only future flights are shown. Date range, source and destination filters are optional.

`ticket_dao.list_for_customer`

```sql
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
ORDER BY f.departure_datetime;
```

## C2. Search for flights

Page: Search & Buy. Same endpoint and queries as P1.

## C3. Purchase a ticket

Page: Search & Buy. Endpoint: `POST /api/customer/tickets`.

Runs in one transaction:

1. Lock the flight row, so two buyers cannot take the last seat.
2. Reject if the flight does not exist, is canceled or has already departed.
3. Count active tickets and reject if the flight is full.
4. Compute the price (x 1.25 if 60% or more of seats are sold).
5. Insert the ticket with the price and card details. The security code is not collected.

`flight_dao.get_for_update`

```sql
SELECT f.base_price, f.status, f.departure_datetime, ap.num_seats
FROM flight f
JOIN airplane ap ON ap.airline_name = f.airline_name
                AND ap.airplane_id  = f.airplane_id
WHERE f.airline_name = :airline_name
  AND f.flight_num = :flight_num
  AND f.departure_datetime = :departure_datetime
FOR UPDATE OF f;
```

`ticket_dao.count_for_flight`

```sql
SELECT COUNT(*)
FROM ticket
WHERE airline_name = :airline_name
  AND flight_num = :flight_num
  AND departure_datetime = :departure_datetime
  AND canceled_datetime IS NULL;
```

`ticket_dao.insert`

```sql
INSERT INTO ticket
  (airline_name, flight_num, departure_datetime, customer_email,
   sold_price, card_type, card_number, name_on_card, card_expiration,
   purchase_datetime)
VALUES
  (:airline_name, :flight_num, :departure_datetime, :customer_email,
   :sold_price, :card_type, :card_number, :name_on_card, :card_expiration,
   NOW());
```

## C4. Cancel a trip

Page: My Flights. Endpoint: `DELETE /api/customer/tickets/{ticket_id}`.

First checks that the ticket belongs to this customer and that departure is more than 24 hours away. The ticket is then marked canceled rather than deleted, which keeps the purchase history. The seat becomes available again because seat counts only include active tickets.

`ticket_dao.get_owned`

```sql
SELECT ticket_id, departure_datetime
FROM ticket
WHERE ticket_id = :ticket_id
  AND customer_email = :customer_email
  AND canceled_datetime IS NULL;
```

`ticket_dao.cancel`

```sql
UPDATE ticket
SET canceled_datetime = NOW()
WHERE ticket_id = :ticket_id
  AND customer_email = :customer_email
  AND canceled_datetime IS NULL;
```

## C5. Rate and comment on a past flight

Page: My Flights. Endpoint: `POST /api/customer/ratings`.

Allowed only if the customer holds an active ticket for the flight and the flight has landed and was not canceled. Rating the same flight again replaces the earlier rating.

`ticket_dao.has_taken`

```sql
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
  AND f.status <> 'canceled'
LIMIT 1;
```

`rates_dao.upsert`

```sql
INSERT INTO rates
  (customer_email, airline_name, flight_num, departure_datetime, rating, comment)
VALUES
  (:customer_email, :airline_name, :flight_num, :departure_datetime, :rating, :comment)
AS new
ON DUPLICATE KEY UPDATE rating = new.rating, comment = new.comment;
```

## C6. Track my spending

Page: Spending. Endpoint: `GET /api/customer/spending`.

By default shows the total for the past 365 days and a month-by-month chart for the last 6 months. With a date range, both cover that range. Months with no purchases are filled with zero in Python.

`ticket_dao.total_spent`

```sql
SELECT COALESCE(SUM(sold_price), 0)
FROM ticket
WHERE customer_email = :customer_email
  AND canceled_datetime IS NULL
  AND purchase_datetime >= :start
  AND purchase_datetime <= :end;
```

`ticket_dao.monthly_spent`

```sql
SELECT DATE_FORMAT(purchase_datetime, '%Y-%m') AS month,
       SUM(sold_price) AS total
FROM ticket
WHERE customer_email = :customer_email
  AND canceled_datetime IS NULL
  AND purchase_datetime >= :start
  AND purchase_datetime <= :end
GROUP BY month
ORDER BY month;
```

## C7. Log out

Endpoint: `POST /api/auth/logout`. Clears the session and shows the login page with a goodbye message. No query.

# Airline staff use cases

All staff queries are limited to the airline the logged-in staff member works for.

## S1. View flights

Page: Flights (staff home). Endpoints: `GET /api/staff/flights`, `GET /api/staff/flights/customers`.

Shows the airline's flights for the next 30 days by default, with optional date range, source and destination filters.

`flight_dao.list_for_airline`

```sql
SELECT f.airline_name, f.flight_num, f.departure_datetime, f.arrival_datetime,
       f.departure_airport, dep.city AS departure_city,
       f.arrival_airport,   arr.city AS arrival_city,
       f.base_price, f.status, f.airplane_id, ap.num_seats,
       (SELECT COUNT(*) FROM ticket t
         WHERE t.airline_name = f.airline_name
           AND t.flight_num = f.flight_num
           AND t.departure_datetime = f.departure_datetime
           AND t.canceled_datetime IS NULL) AS seats_sold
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
ORDER BY f.departure_datetime;
```

Customers on a selected flight:

`ticket_dao.list_customers_for_flight`

```sql
SELECT c.email, c.name, t.ticket_id, t.sold_price
FROM ticket t
JOIN customer c ON c.email = t.customer_email
WHERE t.airline_name = :airline_name
  AND t.flight_num = :flight_num
  AND t.departure_datetime = :departure_datetime
  AND t.canceled_datetime IS NULL
ORDER BY c.name;
```

## S2. Create a flight

Page: Create Flight. Endpoint: `POST /api/staff/flights`.

The departure must be in the future. The database rejects duplicate flights, unknown airports and airplanes that do not belong to the airline. New flights start as on-time. The page then lists the next 30 days of flights (query in S1).

`flight_dao.insert`

```sql
INSERT INTO flight
  (airline_name, flight_num, departure_datetime, departure_airport,
   arrival_airport, arrival_datetime, base_price, airplane_id, status)
VALUES
  (:airline_name, :flight_num, :departure_datetime, :departure_airport,
   :arrival_airport, :arrival_datetime, :base_price, :airplane_id, :status);
```

The form's dropdowns use the airport query in P1 and the airplane list query in S4.

## S3. Change flight status

Page: Flights. Endpoint: `PATCH /api/staff/flights/status`.

Sets a flight to on-time, delayed or canceled. If no flight of this airline matches, an error is returned.

`flight_dao.update_status`

```sql
UPDATE flight
SET status = :status
WHERE airline_name = :airline_name
  AND flight_num = :flight_num
  AND departure_datetime = :departure_datetime;
```

## S4. Add an airplane

Page: Airplanes. Endpoints: `GET` and `POST /api/staff/airplanes`.

Inserts the airplane for the staff member's airline, then shows all of the airline's airplanes as confirmation.

`airplane_dao.insert`

```sql
INSERT INTO airplane (airline_name, airplane_id, num_seats, manufacturer, age)
VALUES (:airline_name, :airplane_id, :num_seats, :manufacturer, :age);
```

`airplane_dao.list_for_airline`

```sql
SELECT airplane_id, num_seats, manufacturer, age
FROM airplane
WHERE airline_name = :airline_name
ORDER BY airplane_id;
```

## S5. Add an airport

Page: Airports. Endpoints: `POST /api/staff/airports`, `GET /api/public/airports`.

Inserts a new airport. A duplicate name returns an error. The page lists all airports (query in P1).

`airport_dao.insert`

```sql
INSERT INTO airport (name, city, country, airport_type)
VALUES (:name, :city, :country, :airport_type);
```

## S6. View flight ratings

Page: Ratings. Endpoint: `GET /api/staff/ratings`.

Gets the average rating for each rated flight, then every rating and comment for each of those flights.

`rates_dao.summary_for_airline`

```sql
SELECT flight_num, departure_datetime,
       AVG(rating) AS avg_rating,
       COUNT(*) AS num_ratings
FROM rates
WHERE airline_name = :airline_name
GROUP BY flight_num, departure_datetime
ORDER BY departure_datetime;
```

`rates_dao.list_for_flight`

```sql
SELECT c.name, r.rating, r.comment
FROM rates r
JOIN customer c ON c.email = r.customer_email
WHERE r.airline_name = :airline_name
  AND r.flight_num = :flight_num
  AND r.departure_datetime = :departure_datetime
ORDER BY c.name;
```

## S7. View frequent customers

Page: Customers. Endpoints: `GET /api/staff/frequent-customers`, `GET /api/staff/customer-flights`.

Ranks customers by tickets bought on this airline in the past 365 days. All customers tied for first are marked as most frequent.

`ticket_dao.top_customers`

```sql
SELECT c.email, c.name, COUNT(*) AS tickets
FROM ticket t
JOIN customer c ON c.email = t.customer_email
WHERE t.airline_name = :airline_name
  AND t.canceled_datetime IS NULL
  AND t.purchase_datetime >= :since
GROUP BY c.email, c.name
ORDER BY tickets DESC, c.name;
```

For a chosen customer, the page lists their past flights on this airline only. This uses the query in C1 with the airline filter set and the end date set to now. Canceled flights are then left out, since they were never taken.

## S8. View reports

Page: Reports. Endpoint: `GET /api/staff/reports/sales`.

Shows tickets sold for a date range (default: past 365 days) and a month-by-month chart.

`ticket_dao.sales_summary`

```sql
SELECT COUNT(*) AS tickets_sold,
       COALESCE(SUM(sold_price), 0) AS revenue
FROM ticket
WHERE airline_name = :airline_name
  AND canceled_datetime IS NULL
  AND purchase_datetime >= :start
  AND purchase_datetime <= :end;
```

`ticket_dao.monthly_sales`

```sql
SELECT DATE_FORMAT(purchase_datetime, '%Y-%m') AS month,
       COUNT(*) AS tickets_sold,
       SUM(sold_price) AS revenue
FROM ticket
WHERE airline_name = :airline_name
  AND canceled_datetime IS NULL
  AND purchase_datetime >= :start
  AND purchase_datetime <= :end
GROUP BY month
ORDER BY month;
```

## S9. View earned revenue

Page: Reports. Endpoint: `GET /api/staff/reports/revenue`.

Runs the sales summary query in S8 twice: for the past 30 days (last month) and the past 365 days (last year).

## S10. Log out

Same as C7.
