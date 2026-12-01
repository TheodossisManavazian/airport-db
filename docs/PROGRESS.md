# Part 3 — Progress & Decisions

Solo project. Progress report due 11/24, final due 12/08.

## Stack

- MySQL (local), FastAPI backend (PyMySQL), React + Vite frontend. All run locally.
- Backend is a JSON API under `/api/*`. Vite proxies `/api` in dev.
- Demo: `vite build`, FastAPI serves `dist/`.

## Decisions

| # | Topic | Decision |
|---|---|---|
| 1 | Cancel trip | Keep the ticket row, set `canceled_datetime` (new column). Seats sold, my flights, spending and sales only count tickets with `canceled_datetime IS NULL`, so the seat frees up and canceled tickets are not billed. Buying again inserts a new row, so history is kept. |
| 2 | Purchase race | Transaction + `SELECT ... FOR UPDATE` on the flight row. |
| 3 | Pricing | If sold/seats >= 60%, `sold_price = base_price * 1.25`. Stored on the ticket. |
| 4 | Passwords | md5 hex, hashed in Python (`hashlib.md5`). MySQL 26.10 has no `MD5()` function. Not hashed in React. |
| 5 | Rating | Upsert (one rating per customer per flight, re-rating overwrites). Only if customer holds a ticket and flight already departed. |
| 6 | Staff register | Pick an existing airline. |
| 7 | Authorization | Role + ownership checked on the server for every route. Identity comes from the session, never the request. |
| 8 | Flight status | Staff can set on-time, delayed, canceled. |
| 9 | Round trip | Two separate result lists (outbound, return). |
| 10 | Seed data | **Official seed = Part 2 data, same rows** (`sql/insert_data.sql` is identical to `tm3098_part_2/insert_data.sql`; both now start with `USE airport_db;`). Optional extras live in `sql/extra_demo_data.sql`. |
| 11 | Keep it simple | Session cookie, parameterized queries, no custom crypto. Report notes: HTTPS needed in real deployment, md5 is weak but required by spec. |

## Backend layout

```
backend/
  main.py       app, session middleware, error handler, includes routers
  db.py         SQLAlchemy engine + transaction() helper (no SQL)
  auth.py       session start/end, require_customer / require_staff guards
  utils.py      AppError, hash_password (md5)
  schemas.py    Pydantic request bodies (input validation)
  routes/       one file per base route: public, auth, customer, staff (HTTP only)
  services/     one file per base route: business logic, opens transactions
  daos/         one file per table: the only place SQL is written
```

- Flow: route -> service -> dao. Routes never touch the DB. Services never write SQL.
- SQLAlchemy used as a connection pool and transaction manager. Queries are plain SQL via `text()` with bound parameters.
- Service opens one transaction and passes the connection to each DAO call, so multi-table work (purchase) is atomic.
- Part 3 uses database `airport_db` (same name as Part 2). Loading `sql/` drops and recreates the tables with the official seed (the Part 2 data).
- Run: `cd backend && .venv/bin/uvicorn main:app --reload --port 8000`.

## Done

- [x] Read spec, Part 1 notes, Part 2 SQL
- [x] `sql/create_tables.sql`: Part 2 schema, fixed 2 trailing-comma errors
- [x] `sql/insert_data.sql`: official seed = Part 2 data (2 airlines, 6 airports, 4 airplanes, 4 customers, 2 staff, 12 flights, 12 tickets, 4 ratings).
- [x] Repo kept minimal: `docs/` holds only the problem statement, ER diagram and relational schema image. Part 2's SQL lives in `sql/` (`create_tables.sql`, `insert_data.sql`, `queries.sql`).
- [x] `make backup` writes `sql/backup.sql` (mysqldump of `airport_db`, structure + data, GTID statements off so it restores on any server). `make loadbackup` restores it (replaces current data). Both tested: all 9 tables matched, and a restore removed a junk row and brought back a deleted ticket. **Re-run it right before hand-in** so it holds the final data.
- [x] `sql/extra_demo_data.sql`: OPTIONAL, load after the seed. Adds a 5-seat Jet Blue plane + flight 601 (3 of 5 sold, shows the 60% surge price) and past flights 401-403 with tickets and ratings (fills the spending / report charts). Gives 16 flights, 21 tickets, 8 ratings.
- [x] Verified schema and seed load cleanly in MySQL

- [x] Backend scaffold with layered structure (above)
- [x] Auth: register (customer, staff), login, logout, `/me`, role guards. Tested: bad login 401, duplicate 409, SQL injection string rejected, logout kills session.
- [x] All DAOs written and tested against the DB (in a rolled-back transaction): flight, ticket, rates, airplane, airport (plus earlier airline, customer, airline_staff, staff_phone). Only the queries the use cases need. Optional filters use `:param IS NULL OR ...` so one query serves default and filtered views.
- [x] Public use cases: `GET /api/public/flights` (one way, or round trip when `return_date` given: returns `outbound` and `return` lists), `GET /api/public/flight-status` (airline + flight number, optional departure/arrival date). Each listed flight includes `current_price` (base x 1.25 at >= 60% sold) and `seats_left`. Tested incl. invalid input.
- [x] `/api/public/airlines` (for the staff register dropdown)

- [x] Customer endpoints (`/api/customer`): `GET /flights`, `POST /tickets` (purchase), `DELETE /tickets/{id}` (cancel), `POST /ratings`, `GET /spending`. Flight search reuses the public endpoint.
- [x] Staff endpoints (`/api/staff`): `GET /flights`, `GET /flights/customers`, `POST /flights`, `PATCH /flights/status`, `GET|POST /airplanes`, `GET|POST /airports`, `GET /ratings`, `GET /frequent-customers`, `GET /customer-flights`, `GET /reports/sales`, `GET /reports/revenue`.
- [x] End-to-end tested over HTTP (about 70 checks): auth boundaries (anon / customer / staff), purchase + surge price, 4 buyers racing for the last seat (exactly 1 wins), 24-hour cancel rule, upsert rating, spending ranges, staff cannot touch another airline's flights, input validation.

- [x] Frontend (React + Vite, `frontend/`): public home (search incl. round trip, flight status), login, register (customer / staff), customer home (My Flights with cancel + rate, Search & Buy, Spending with bar chart + table), staff home (Flights with status change + customer list, Create Flight, Airplanes, Airports, Ratings, Customers, Reports with bar chart + table). Each role sees only its own nav links.
- [x] FastAPI serves the built frontend (`frontend/dist`) so the demo is one process on one URL. Path traversal checked.
- [x] Browser-tested with real clicks: login/logout (goodbye message), customer flights + past flights + ratings, spending, search, buy (validation error then success), inline cancel, staff flights + customer list, reports, ratings, customers, create-flight form, role redirect.

- [x] Dropdowns instead of free text so bad values can't be entered: airport From/To on public search, Search & Buy, My Flights and staff Flights; airline on flight status (flight number stays a text box, as in the spec). New public endpoint `GET /api/public/airports`.
- [x] Polish: staff home dashboard cards (`GET /api/staff/summary`: flights next 30 days, delayed, canceled, tickets and revenue this month), seat-fill bar in flight tables (orange at 60% = surge), customer next-trip card, top destinations chart in staff Reports.
- [x] Schema changes vs Part 2 (grader feedback on Part 2/3): `ticket.canceled_datetime` (purchase history kept on cancel + rebuy) and `CHECK (card_type IN ('credit','debit'))`. Seed data unchanged (its INSERTs name their columns). Purchase was already a transaction (`FOR UPDATE` on the flight row, then count, then insert). Reviews were already limited to a ticket holder on a landed flight.

### Run it
- Demo (one server): `cd frontend && npm run build`, then `cd ../backend && .venv/bin/uvicorn main:app --port 8000`, open http://localhost:8000
- Dev (hot reload): backend as above, plus `cd frontend && npm run dev`, open http://localhost:5173 (Vite proxies `/api`)
- Reset data (official seed): `mysql -u root < sql/create_tables.sql` then `mysql -u root < sql/insert_data.sql`
- Optional extras on top: `(echo "USE airport_db;"; cat sql/extra_demo_data.sql) | mysql -u root`

### Behaviors worth knowing (for the write-up)
- "Last month" revenue = past 30 days, "last year" = past 365 days.
- Spending default = past 365 days total + last 6 calendar months (zero-filled).
- Frequent customer = most tickets bought on the airline in past 365 days; ties all returned.
- Cancel allowed only if departure is more than 24 hours away. Cancel marks the ticket canceled (row kept).
- Rating allowed only after the flight has landed and only for a flight the customer holds a ticket on.
- Staff create-flight requires a future departure; the airplane must belong to the staff member's airline (composite foreign key).

## To do

- [ ] Progress report (11/24)
- [ ] Write-up: file list, use cases with queries, DB backup

## Notes

- `sql/create_tables.sql` and `sql/insert_data.sql` are identical to the files in `tm3098_part_2/` (updated to match: trailing-comma fixes, `ticket.canceled_datetime`, `card_type` CHECK, `USE airport_db;` in the insert file). The originally submitted versions are not kept.
- Test logins: `alice.chen@example.com` / `alice123`, staff `mlopez` / `staff123`.
