USE airport_db;

INSERT INTO airline (name) VALUES
    ('Jet Blue'),
    ('Emirates');

INSERT INTO airport (name, city, country, airport_type) VALUES
    ('JFK', 'New York City', 'USA', 'both'),
    ('LGA', 'New York City', 'USA', 'domestic'),
    ('BOS', 'Boston', 'USA', 'both'),
    ('LAX', 'Los Angeles', 'USA', 'both'),
    ('PVG', 'Shanghai', 'China', 'both'),
    ('MXP', 'Milan', 'Italy', 'both');

INSERT INTO airplane (airline_name, airplane_id, num_seats, manufacturer, age) VALUES
    ('Jet Blue', 1, 162, 'Airbus', 12),
    ('Jet Blue', 2, 200, 'Boeing', 3),
    ('Jet Blue', 3, 100, 'Boeing', 15),
    ('Emirates', 1, 517, 'Airbus',  10);

INSERT INTO customer (email, password, name, building_num, street, city, state, phone_num, passport_num, passport_exp, passport_country, dob) VALUES
    ('alice.chen@example.com', '7abdccbea8473767e91378e37850d296', 'Alice Chen', '370', 'Jay St', 'Brooklyn', 'NY', '718-555-0101', 'P12345678', '2031-05-20', 'USA', '1998-04-12'),  -- password: alice123
    ('bob.martinez@example.com', '2acba7f51acfd4fd5102ad090fc612ee', 'Bob Martinez', '45', 'Park Ave', 'New York', 'NY', '212-555-0144', 'P23456789', '2029-11-02', 'USA', '1990-08-23'),  -- password: bob123
    ('wei.zhang@example.com', 'ab5fdb10433f4b54d255cc6fce12efb5', 'Wei Zhang', '88', 'Christopher Columbus Dr', 'Jersey City', 'NJ', '201-555-0177', 'E87654321', '2030-02-14', 'China', '1995-12-01'),  -- password: wei123
    ('priya.patel@example.com', '48467d2cc726e8847fbc51f5b0bdc1d1', 'Priya Patel', '12', 'Beacon St', 'Boston', 'MA', '617-555-0199', 'P34567890', '2032-09-09', 'USA', '2001-01-30');  -- password: priya123

INSERT INTO airline_staff (username, password, first_name, last_name, dob, email, airline_name) VALUES
    ('mlopez', 'de9bf5643eabf80f4a56fda3bbb84483', 'Maria', 'Lopez', '1985-03-14', 'maria.lopez@example.com', 'Jet Blue'),  -- password: staff123
    ('dkim',   '3b615550a12aafc90faeedf650fa03c9', 'David', 'Kim', '1992-07-08', 'david.kim@example.com', 'Jet Blue');  -- password: staff456

INSERT INTO staff_phone (username, phone_num) VALUES
    ('mlopez', '718-555-0110'),
    ('mlopez', '917-555-0111'),
    ('dkim', '646-555-0120');

INSERT INTO flight (airline_name, flight_num, departure_datetime, departure_airport, arrival_airport, arrival_datetime, base_price, airplane_id, status) VALUES
    ('Jet Blue', '201', '2026-09-10 08:00:00', 'JFK', 'BOS', '2026-09-10 09:15:00', 119.00, 3, 'on-time'),
    ('Jet Blue', '202', '2026-09-14 18:00:00', 'BOS', 'JFK', '2026-09-14 19:20:00', 119.00, 3, 'delayed'),
    ('Jet Blue', '101', '2026-10-03 13:00:00', 'JFK', 'PVG', '2026-10-04 17:30:00', 899.00, 2, 'on-time'),
    ('Jet Blue', '301', '2026-10-20 07:00:00', 'JFK', 'LAX', '2026-10-20 10:25:00', 279.00, 1, 'delayed'),
    ('Jet Blue', '301', '2026-12-01 07:00:00', 'JFK', 'LAX', '2026-12-01 10:25:00', 279.00, 1, 'on-time'),
    ('Jet Blue', '302', '2026-12-05 22:00:00', 'LAX', 'JFK', '2026-12-06 06:30:00', 299.00, 1, 'delayed'),
    ('Jet Blue', '101', '2026-12-15 13:00:00', 'JFK', 'PVG', '2026-12-16 17:30:00', 899.00, 2, 'on-time'),
    ('Jet Blue', '501', '2026-12-18 09:00:00', 'LGA', 'BOS', '2026-12-18 10:10:00', 109.00, 3, 'on-time'),
    ('Jet Blue', '102', '2026-12-22 15:00:00', 'PVG', 'JFK', '2026-12-22 17:45:00', 949.00, 2, 'delayed'),
    ('Jet Blue', '201', '2027-01-10 08:00:00', 'JFK', 'BOS', '2027-01-10 09:15:00', 119.00, 3, 'on-time'),
    ('Jet Blue', '202', '2027-01-12 18:00:00', 'BOS', 'JFK', '2027-01-12 19:20:00', 119.00, 3, 'canceled'),
    ('Emirates', '206', '2026-12-10 22:30:00', 'JFK', 'MXP', '2026-12-11 12:50:00', 650.00, 1, 'on-time');

INSERT INTO ticket (ticket_id, airline_name, flight_num, departure_datetime, customer_email, sold_price, card_type, card_number, name_on_card, card_expiration, purchase_datetime) VALUES
    (1,  'Jet Blue', '201', '2026-09-10 08:00:00', 'alice.chen@example.com', 119.00, 'credit', '4111111111111111', 'Alice Chen', '2028-07-31', '2026-08-20 14:22:00'),
    (2,  'Jet Blue', '201', '2026-09-10 08:00:00', 'bob.martinez@example.com', 119.00, 'debit', '4000056655665556', 'Bob Martinez', '2027-03-31', '2026-08-25 09:10:00'),
    (3,  'Jet Blue', '202', '2026-09-14 18:00:00', 'alice.chen@example.com', 119.00, 'credit', '4111111111111111', 'Alice Chen', '2028-07-31', '2026-08-20 14:25:00'),
    (4,  'Jet Blue', '101', '2026-10-03 13:00:00', 'wei.zhang@example.com', 899.00, 'credit', '5555555555554444', 'Wei Zhang', '2029-01-31', '2026-09-01 20:05:00'),
    (5,  'Jet Blue', '301', '2026-10-20 07:00:00', 'priya.patel@example.com', 279.00, 'debit', '5200828282828210', 'Priya Patel', '2028-11-30', '2026-10-01 11:45:00'),
    (6,  'Jet Blue', '101', '2026-12-15 13:00:00', 'wei.zhang@example.com', 899.00, 'credit', '5555555555554444', 'Wei Zhang', '2029-01-31', '2026-10-28 21:30:00'),
    (7,  'Jet Blue', '102', '2026-12-22 15:00:00', 'wei.zhang@example.com', 949.00, 'credit', '5555555555554444', 'Wei Zhang', '2029-01-31', '2026-10-28 21:32:00'),
    (8,  'Jet Blue', '101', '2026-12-15 13:00:00', 'alice.chen@example.com', 899.00, 'credit', '4111111111111111', 'Alice Chen', '2028-07-31', '2026-11-02 10:15:00'),
    (9,  'Jet Blue', '301', '2026-12-01 07:00:00', 'bob.martinez@example.com', 279.00, 'debit', '4000056655665556', 'Bob Martinez', '2027-03-31', '2026-11-05 16:40:00'),
    (10, 'Jet Blue', '302', '2026-12-05 22:00:00', 'bob.martinez@example.com', 299.00, 'debit', '4000056655665556', 'Bob Martinez', '2027-03-31', '2026-11-05 16:42:00'),
    (11, 'Jet Blue', '201', '2027-01-10 08:00:00', 'priya.patel@example.com', 119.00, 'debit', '5200828282828210', 'Priya Patel', '2028-11-30', '2026-11-06 08:05:00'),
    (12, 'Emirates', '206', '2026-12-10 22:30:00', 'wei.zhang@example.com', 850.00, 'debit', '5200828282828210', 'Wei Zhang', '2028-11-30', '2026-11-06 08:05:00');

INSERT INTO rates (customer_email, airline_name, flight_num, departure_datetime, rating, comment) VALUES
    ('alice.chen@example.com', 'Jet Blue', '201', '2026-09-10 08:00:00', 5, 'Smooth flight and friendly crew.'),
    ('bob.martinez@example.com', 'Jet Blue', '201', '2026-09-10 08:00:00', 4, 'On time, but the cabin was cold.'),
    ('alice.chen@example.com', 'Jet Blue', '202', '2026-09-14 18:00:00', 3, 'Delayed about an hour, otherwise fine.'),
    ('wei.zhang@example.com', 'Jet Blue', '101', '2026-10-03 13:00:00', 4, 'Long flight but comfortable seats.');
