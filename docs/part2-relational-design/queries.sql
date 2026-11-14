-- a. Show all the future flights in the system.
SELECT airline_name, flight_num, departure_airport, departure_datetime, arrival_airport, arrival_datetime, base_price, airplane_id, status FROM flight
WHERE departure_datetime > NOW()
ORDER BY departure_datetime;

-- b. Show all of the delayed flights in the system.
SELECT airline_name, flight_num, departure_airport, departure_datetime, arrival_airport, arrival_datetime, status FROM flight
WHERE status = 'delayed'
ORDER BY departure_datetime;

-- c. Show the customer names who bought tickets.
SELECT DISTINCT c.name FROM customer c
JOIN ticket t ON t.customer_email = c.email
ORDER BY c.name;

-- d. Show all the airplanes owned by the airline Jet Blue.
SELECT airplane_id, num_seats, manufacturer, age FROM airplane
WHERE airline_name = 'Jet Blue'
ORDER BY airplane_id;
