# Application files

## Directory layout

- `backend/`: Python FastAPI backend
    - `daos/`: data access objects, the only layer that can talk to the MySQL database
    - `services/`: service layer, handles the logic and goes through a DAO to access the database
    - `routes/`: route layer, where the API endpoints live; talks directly to services
- `frontend/`: React frontend
    - `src/`: main frontend code
        - `components/`: reusable components we can drop into place
        - `pages/`: all the different pages
- `sql/`: table definitions and database backup
- `docs/`: project documents
- `Makefile`: easy management of the project

## Root

| File | Contents |
|---|---|
| `README.md` | What the project is and how to run it |
| `Makefile` | `make backend`, `frontend`, `backup`, `loadbackup` |
| `.gitignore` | Files kept out of git |

## SQL (`sql/`)

| File | Contents |
|---|---|
| `create_tables.sql` | Creates database `airport_db` and its 9 tables |
| `backup.sql` | Database backup (structure and data), written by `make backup` |

## Backend (`backend/`)

| File | Contents |
|---|---|
| `main.py` | App entry point: session middleware, error handler, routers, serves the built frontend |
| `db.py` | Database engine and transaction helper |
| `auth.py` | Session start/end and the customer and staff guards |
| `utils.py` | Error class, md5 hashing, ticket price rule, date helpers |
| `schemas.py` | Request body models and input validation |
| `requirements.txt` | Python dependencies |

### Routes (`backend/routes/`): HTTP endpoints

| File | Contents |
|---|---|
| `__init__.py` | Empty package marker |
| `public.py` | Airlines, airports, flight search, flight status |
| `auth.py` | Register, login, logout, current user |
| `customer.py` | My flights, purchase, cancel, rate, spending |
| `staff.py` | Flights, airplanes, airports, ratings, customers, reports |

### Services (`backend/services/`): business rules and transactions

| File | Contents |
|---|---|
| `__init__.py` | Empty package marker |
| `public_service.py` | Flight search and status, current price and seats left |
| `auth_service.py` | Registration, login, user lookup |
| `customer_service.py` | Customer use cases |
| `staff_service.py` | Airline staff use cases |

### Data access (`backend/daos/`): all SQL, one file per table

| File | Contents |
|---|---|
| `__init__.py` | Empty package marker |
| `airline_dao.py` | Queries on `airline` |
| `airport_dao.py` | Queries on `airport` |
| `airplane_dao.py` | Queries on `airplane` |
| `flight_dao.py` | Queries on `flight` |
| `customer_dao.py` | Queries on `customer` |
| `airline_staff_dao.py` | Queries on `airline_staff` |
| `staff_phone_dao.py` | Queries on `staff_phone` |
| `ticket_dao.py` | Queries on `ticket` |
| `rates_dao.py` | Queries on `rates` |

## Frontend (`frontend/`)

| File | Contents |
|---|---|
| `index.html` | HTML page the app mounts into |
| `package.json`, `package-lock.json` | JavaScript dependencies and scripts |
| `vite.config.js` | Build config and `/api` proxy |
| `src/main.jsx` | Starts the React app |
| `src/App.jsx` | Page routes, grouped by role |
| `src/auth.jsx` | Login state and role guard |
| `src/api.js` | Requests to the backend, error messages, date and money formatting |
| `src/styles.css` | All styling |

### Components (`frontend/src/components/`)

| File | Contents |
|---|---|
| `Nav.jsx` | Navigation bar with role-specific links and logout |
| `FlightSearch.jsx` | One way and round trip search form and results |
| `FlightStatus.jsx` | Flight status form and results |
| `FlightTable.jsx` | Flight list table |
| `AirportSelect.jsx` | City and airport dropdown |
| `BarChart.jsx` | Bar chart for spending and reports |
| `Msg.jsx` | Error and success messages |

### Pages (`frontend/src/pages/`)

| File | Contents |
|---|---|
| `Home.jsx` | Public info: search and flight status, for everyone |
| `Login.jsx` | Customer and staff login, goodbye message |
| `Register.jsx` | Customer and staff registration |
| `customer/MyFlights.jsx` | Customer home: purchased flights, cancel, rate |
| `customer/SearchAndBuy.jsx` | Search flights, buy tickets, check flight status |
| `customer/Spending.jsx` | Spending totals and monthly chart |
| `staff/Flights.jsx` | Staff home: flights, passengers, status changes |
| `staff/CreateFlight.jsx` | Create a flight |
| `staff/Airplanes.jsx` | Add and list airplanes |
| `staff/Airports.jsx` | Add and list airports |
| `staff/Ratings.jsx` | Ratings and comments per flight |
| `staff/Customers.jsx` | Frequent customers and a customer's flights |
| `staff/Reports.jsx` | Ticket sales and revenue |

## Documents (`docs/`)

| File | Contents |
|---|---|
| `FILES.md` | This list |
| `USE-CASES.md` | Every use case and the queries it runs |
