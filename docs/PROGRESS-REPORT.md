# Progress Report: Part 3 (Air Ticket Reservation System)

CS-GY 6083, Fall 2026. Solo project (tm3098). Report date: 11/14/2026. Due 11/24/2026.
[airport-db repo](https://github.com/TheodossisManavazian/airport-db)

## Summary

Pretty much all required use cases are implemented. The remaining work is documentation, testing and demo.

- **Stack:** 
    - MySQL (`airport_db`), 
    - Python FastAPI backend
    - React frontend

- **Repo File Structure:**
    - `backend/` - Python FastAPI Backend
        - `daos/` - data access objects. the only layer than can talk to our mysql db
        - `services/` - service layer, handles any logic. needs to go through a DAO to access db
        - `routes/` - our route layer, our api endpoints live and route here. talks directly to services
    - `frontend/` - React frontend
        - `src/` - main frontend code
            - `components/` - houses reusable components we can drop into place
            - `pages/` - houses all our different pages

    `sql/` - any supporting SQL statementss
    `Makefile` - makefile to easily manage the project


## Make Commands:

| Command | What it does |
|---|---|
| `make backend` | Creates the virtual environment and installs dependencies if needed, then starts the API on port 8000 |
| `make frontend` | Installs dependencies if needed, builds the React app and serves it on port 5173 |
| `make backup` | Dumps the whole database (tables and data) to `sql/backup.sql` |
| `make loadbackup` | Restores the database from `sql/backup.sql` (replaces the current data) |


## Use case status

| Area | Use case | Status |
|---|---|---|
| Public | Search future flights (one way, round trip) by airport or city and date | Done |
| Public | Flight status by airline, flight number, date | Done |
| Public | Register (customer, staff), login, logout | Done |
| Customer | View my flights (future by default, filters) | Done |
| Customer | Purchase ticket (surge price at >= 60% sold) | Done |
| Customer | Cancel trip (more than 24 h before departure) | Done |
| Customer | Rate and comment on a past flight | Done |
| Customer | Track spending (past year, last 6 months, custom range) | Done |
| Staff | View flights (next 30 days by default, filters), customers on a flight | Done |
| Staff | Create flight, change flight status | Done |
| Staff | Add airplane, add airport | Done |
| Staff | View ratings and comments per flight | Done |
| Staff | Most frequent customer, a customer's flights on the airline | Done |
| Extra | Staff home dashboard cards (flights next 30 days, delayed, canceled, tickets and revenue this month) | Done |
| Extra | Seat-fill bar in flight tables (orange at 60% sold, where the surge price starts) | Done |
| Extra | Customer "next trip" card; top-5 destinations chart in staff reports | Done |
| Staff | Sales reports (tickets per month, revenue last month / last year) | Done |

## Design Decisions checklist

| Requirement | How |
|---|---|
| `password = md5(y)` login | md5 computed in Python (`hashlib`). MySQL 26.10 has no `MD5()` |
| SQL statements | Every query is `text(sql)` with bound `:named` parameters, Ive used this convention for many years and I like it best |
| XSS protection | React already escapes rendered text, no problems here|
| Session per user | Signed cookie session, username stored in session |
| Server side authorization | `require_customer` / `require_staff` guards on every protected route. identity and airline come from the session |
| Separate home page per role | `/customer`, `/staff` and the nav shows only that role's links |
| Error message on failed action | `AppError` -> JSON -> error banner |
| Cancel Flight | Keep the ticket row and set `canceled_datetime`, so purchase history survives a cancel and rebuy. Seats, spending and sales only count active tickets, so the seat frees automatically |
| Rate Flight | Upsert, one per customer per flight. only for a flight the customer holds a ticket on that has landed |
| Input validation | Dropdowns instead of free text for airports and airlines |


## Remaining work

- More testing
- Cleanup code, make sure all the sql statements are correct.
- Submit
