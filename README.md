# Air Ticket Reservation System

NYU CS-GY 6083 (Principles of Database Systems), Part 3. Customers search, buy, cancel and rate flights; airline staff manage flights and view reports.

Stack: MySQL, FastAPI (Python), React (Vite). Everything runs locally. See `docs/FILES.md` for the file list and `docs/USE-CASES.md` for the use cases and their queries.

## Deliverables

| Item | Location |
|---|---|
| Source code | `backend/`, `frontend/`, `sql/create_tables.sql` |
| List of files and what is in each | `docs/FILES.md` |
| Use cases and the queries they run | `docs/USE-CASES.md` |
| Database backup (table structures and data) | `sql/backup.sql` |

## Requirements

- MySQL 8.0.19 or newer, running, with a `root` user and no password
- Python 3.10 or newer
- Node.js 20.19+ or 22.12+, with npm
- `make`

Run all commands from the project root.

## 1. Load the database and data

Start MySQL (for Homebrew: `brew services start mysql`), then:

```
make loadbackup
```

This creates the database `airport_db` with all tables and data from `sql/backup.sql`. It replaces any existing tables in `airport_db`.

## 2. Start the backend

In one terminal:

```
make backend
```

The first run creates a virtual environment and installs the Python packages. The API listens on http://localhost:8000.

## 3. Start the frontend

In a second terminal:

```
make frontend
```

The first run installs the npm packages. Then open **http://localhost:5173**. If that port is taken, use `make frontend FRONTEND_PORT=4173`.

Both terminals stay running. Stop each with Ctrl+C.

Optional single-server mode: after the frontend has been built once, restarting `make backend` also serves the website at http://localhost:8000.

## Test logins

| Role | Username | Password |
|---|---|---|
| Customer | `alice.chen@example.com` | `alice123` |
| Customer | `bob.martinez@example.com` | `bob123` |
| Airline staff (Jet Blue) | `mlopez` | `staff123` |

## Starting with empty tables

To load different test data, create the tables without data:

```
mysql -u root < sql/create_tables.sql
```

Then run your own `INSERT` statements against `airport_db`. Airlines can only be added this way, and at least one airline is needed before staff can register.

## Saving the database

```
make backup
```

Writes the current database (structure and data) to `sql/backup.sql`, replacing the previous file.

## Other MySQL accounts

The backend connects as `root` with no password. To use another account, set `DATABASE_URL` before `make backend`:

```
export DATABASE_URL="mysql+pymysql://USER:PASSWORD@localhost/airport_db"
```

`make backup`, `make loadbackup` and the `mysql` commands above use `root`; change `-u root` in the `Makefile` if needed.
