# Air Ticket Reservation System

NYU CS-GY 6083 (Principles of Database Systems), Part 3. Customers search, buy, cancel and rate flights; airline staff manage flights and view reports.

Stack: MySQL, FastAPI (Python), React (Vite). Everything runs locally. See `docs/ARCHITECTURE.md` for the file layout and `docs/PROGRESS.md` for design decisions.

## Requirements

MySQL (root user, no password), Python 3, Node.js + npm.

## Setup

Load the database (creates `airport_db`, drops and recreates its tables):

```
mysql -u root < sql/create_tables.sql
(echo "USE airport_db;"; cat sql/insert_data.sql) | mysql -u root
```

Optional extra demo data (surge pricing, charts):

```
(echo "USE airport_db;"; cat sql/extra_demo_data.sql) | mysql -u root
```

## Run

```
make backend     # venv + deps + API on http://localhost:8000
make frontend    # build + serve UI on http://localhost:5173 (FRONTEND_PORT=4173 to change)
```

`make backend` also serves the built frontend, so after one `make frontend` build, http://localhost:8000 is enough.

Test logins: customer `alice.chen@example.com` / `alice123`, staff `mlopez` / `staff123`.

## Database backup

```
make backup        # writes sql/backup.sql
make loadbackup    # restores it (replaces current data)
```
