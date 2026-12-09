CREATE DATABASE IF NOT EXISTS airport_db;

USE airport_db;

DROP TABLE IF EXISTS rates;
DROP TABLE IF EXISTS ticket;
DROP TABLE IF EXISTS staff_phone;
DROP TABLE IF EXISTS airline_staff;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS flight;
DROP TABLE IF EXISTS airplane;
DROP TABLE IF EXISTS airport;
DROP TABLE IF EXISTS airline;

CREATE TABLE airline (
    name VARCHAR(50) PRIMARY KEY
);

CREATE TABLE airport (
    name         VARCHAR(50) PRIMARY KEY,
    city         VARCHAR(50) NOT NULL,
    country      VARCHAR(50) NOT NULL,
    airport_type VARCHAR(15) NOT NULL,
    CHECK (airport_type IN ('domestic', 'international', 'both'))
);

CREATE TABLE airplane (
    airline_name VARCHAR(50) NOT NULL,
    airplane_id  INT         NOT NULL,
    num_seats    INT         NOT NULL,
    manufacturer VARCHAR(50) NOT NULL,
    age          INT         NOT NULL,
    PRIMARY KEY (airline_name, airplane_id),
    FOREIGN KEY (airline_name) REFERENCES airline(name) ON DELETE CASCADE,

    CHECK (num_seats BETWEEN 1 AND 1000),
    CHECK (age BETWEEN 0 AND 100)
);

CREATE TABLE flight (
    airline_name       VARCHAR(50)   NOT NULL,
    flight_num         VARCHAR(10)   NOT NULL,
    departure_datetime DATETIME      NOT NULL,
    departure_airport  VARCHAR(50)   NOT NULL,
    arrival_airport    VARCHAR(50)   NOT NULL,
    arrival_datetime   DATETIME      NOT NULL,
    base_price         DECIMAL(10,2) NOT NULL,
    airplane_id        INT           NOT NULL,
    status             VARCHAR(10)   NOT NULL DEFAULT 'on-time',
    PRIMARY KEY (airline_name, flight_num, departure_datetime),
    FOREIGN KEY (airline_name) REFERENCES airline(name) ON DELETE CASCADE,
    FOREIGN KEY (departure_airport) REFERENCES airport(name),
    FOREIGN KEY (arrival_airport) REFERENCES airport(name),
    FOREIGN KEY (airline_name, airplane_id) REFERENCES airplane(airline_name, airplane_id),

    CHECK (departure_airport <> arrival_airport),
    CHECK (arrival_datetime > departure_datetime),
    CHECK (base_price >= 0),
    CHECK (status IN ('on-time', 'delayed', 'canceled'))
);

CREATE TABLE customer (
    email            VARCHAR(100) PRIMARY KEY,
    password         VARCHAR(255) NOT NULL,
    name             VARCHAR(100) NOT NULL,
    building_num     VARCHAR(10)  NOT NULL,
    street           VARCHAR(100) NOT NULL,
    city             VARCHAR(50)  NOT NULL,
    state            VARCHAR(50)  NOT NULL,
    phone_num        VARCHAR(20)  NOT NULL,
    passport_num     VARCHAR(20)  NOT NULL,
    passport_exp     DATE         NOT NULL,
    passport_country VARCHAR(50)  NOT NULL,
    dob              DATE         NOT NULL
);

CREATE TABLE airline_staff (
    username     VARCHAR(50)  PRIMARY KEY,
    password     VARCHAR(255) NOT NULL,
    first_name   VARCHAR(50)  NOT NULL,
    last_name    VARCHAR(50)  NOT NULL,
    dob          DATE         NOT NULL,
    email        VARCHAR(100) NOT NULL,
    airline_name VARCHAR(50)  NOT NULL,
    FOREIGN KEY (airline_name) REFERENCES airline(name)
);

CREATE TABLE staff_phone (
    username  VARCHAR(50) NOT NULL,
    phone_num VARCHAR(20) NOT NULL,
    PRIMARY KEY (username, phone_num),
    FOREIGN KEY (username) REFERENCES airline_staff(username) ON DELETE CASCADE
);

CREATE TABLE ticket (
    ticket_id          INT AUTO_INCREMENT PRIMARY KEY,
    airline_name       VARCHAR(50)   NOT NULL,
    flight_num         VARCHAR(10)   NOT NULL,
    departure_datetime DATETIME      NOT NULL,
    customer_email     VARCHAR(100),
    sold_price         DECIMAL(10,2),
    card_type          VARCHAR(10),
    card_number        VARCHAR(19),
    name_on_card       VARCHAR(100),
    card_expiration    DATE,
    purchase_datetime  DATETIME,
    canceled_datetime  DATETIME,
    FOREIGN KEY (airline_name, flight_num, departure_datetime) REFERENCES flight(airline_name, flight_num, departure_datetime),
    FOREIGN KEY (customer_email) REFERENCES customer(email),

    CHECK (sold_price >= 0),
    CHECK (card_type IN ('credit', 'debit'))
);

CREATE TABLE rates (
    customer_email     VARCHAR(100) NOT NULL,
    airline_name       VARCHAR(50)  NOT NULL,
    flight_num         VARCHAR(10)  NOT NULL,
    departure_datetime DATETIME     NOT NULL,
    rating             INT          NOT NULL,
    comment            VARCHAR(500),
    PRIMARY KEY (customer_email, airline_name, flight_num, departure_datetime),
    FOREIGN KEY (customer_email) REFERENCES customer(email),
    FOREIGN KEY (airline_name, flight_num, departure_datetime) REFERENCES flight(airline_name, flight_num, departure_datetime),
   
    CHECK (rating BETWEEN 1 AND 5)
);
