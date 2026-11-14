-- OPTIONAL extra demo data (not part of the official seed).
-- Load AFTER insert_data.sql. Adds: a 5-seat plane + flight 601 (3 of 5 sold, shows the 60% surge price),
-- and past flights 401-403 with tickets and ratings (fills the spending / report charts).
-- Official seed = insert_data.sql = Part 2 data.

-- Tiny plane (5 seats) to demo the 60% demand pricing rule and sold-out handling
INSERT INTO airplane (airline_name, airplane_id, num_seats, manufacturer, age) VALUES
    ('Jet Blue', 4, 5, 'Embraer', 6);

INSERT INTO flight (airline_name, flight_num, departure_datetime, departure_airport, arrival_airport, arrival_datetime, base_price, airplane_id, status) VALUES
    ('Jet Blue', '601', '2026-12-12 09:00:00', 'JFK', 'BOS', '2026-12-12 10:15:00', 129.00, 4, 'on-time'),   -- 3 of 5 sold: next ticket costs base * 1.25
    ('Jet Blue', '401', '2026-06-15 10:00:00', 'BOS', 'LAX', '2026-06-15 13:30:00', 249.00, 1, 'on-time'),   -- past flights for spending / reports across months
    ('Jet Blue', '402', '2026-07-20 12:00:00', 'LAX', 'JFK', '2026-07-20 20:15:00', 259.00, 1, 'on-time'),
    ('Jet Blue', '403', '2026-08-05 06:30:00', 'JFK', 'LAX', '2026-08-05 09:50:00', 239.00, 2, 'delayed');

INSERT INTO ticket (ticket_id, airline_name, flight_num, departure_datetime, customer_email, sold_price, card_type, card_number, name_on_card, card_expiration, purchase_datetime) VALUES
    (13, 'Jet Blue', '601', '2026-12-12 09:00:00', 'alice.chen@example.com',   129.00, 'credit', '4111111111111111', 'Alice Chen',   '2028-07-31', '2026-11-08 10:00:00'),
    (14, 'Jet Blue', '601', '2026-12-12 09:00:00', 'bob.martinez@example.com', 129.00, 'debit',  '4000056655665556', 'Bob Martinez', '2027-03-31', '2026-11-08 11:00:00'),
    (15, 'Jet Blue', '601', '2026-12-12 09:00:00', 'priya.patel@example.com',  129.00, 'debit',  '5200828282828210', 'Priya Patel',  '2028-11-30', '2026-11-09 12:00:00'),
    (16, 'Jet Blue', '401', '2026-06-15 10:00:00', 'alice.chen@example.com',   249.00, 'credit', '4111111111111111', 'Alice Chen',   '2028-07-31', '2026-05-30 09:00:00'),
    (17, 'Jet Blue', '401', '2026-06-15 10:00:00', 'wei.zhang@example.com',    249.00, 'credit', '5555555555554444', 'Wei Zhang',    '2029-01-31', '2026-06-01 15:30:00'),
    (18, 'Jet Blue', '402', '2026-07-20 12:00:00', 'bob.martinez@example.com', 259.00, 'debit',  '4000056655665556', 'Bob Martinez', '2027-03-31', '2026-07-01 13:00:00'),
    (19, 'Jet Blue', '402', '2026-07-20 12:00:00', 'alice.chen@example.com',   259.00, 'credit', '4111111111111111', 'Alice Chen',   '2028-07-31', '2026-07-02 18:20:00'),
    (20, 'Jet Blue', '403', '2026-08-05 06:30:00', 'priya.patel@example.com',  239.00, 'debit',  '5200828282828210', 'Priya Patel',  '2028-11-30', '2026-07-15 08:45:00'),
    (21, 'Jet Blue', '403', '2026-08-05 06:30:00', 'wei.zhang@example.com',    239.00, 'credit', '5555555555554444', 'Wei Zhang',    '2029-01-31', '2026-07-16 19:10:00');

INSERT INTO rates (customer_email, airline_name, flight_num, departure_datetime, rating, comment) VALUES
    ('alice.chen@example.com',   'Jet Blue', '401', '2026-06-15 10:00:00', 5, 'Great cross-country flight.'),
    ('wei.zhang@example.com',    'Jet Blue', '401', '2026-06-15 10:00:00', 4, 'Good legroom.'),
    ('bob.martinez@example.com', 'Jet Blue', '402', '2026-07-20 12:00:00', 2, 'Long delay at the gate.'),
    ('priya.patel@example.com',  'Jet Blue', '403', '2026-08-05 06:30:00', 3, 'Delayed, crew was apologetic.');
