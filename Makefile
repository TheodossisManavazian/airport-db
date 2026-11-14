VENV := backend/.venv
# Override if 5173 is taken:  make frontend FRONTEND_PORT=4173
FRONTEND_PORT ?= 5173

.PHONY: backend frontend backup loadbackup

# Create the virtual environment (if needed), install dependencies, start the API.
# API + built frontend (if frontend/dist exists): http://localhost:8000
backend: $(VENV)/.installed
	cd backend && .venv/bin/uvicorn main:app --reload --port 8000

# Install frontend dependencies (if needed), build, and serve the build.
# Open http://localhost:$(FRONTEND_PORT)  (/api is proxied to the backend on port 8000)
frontend: frontend/node_modules
	cd frontend && npm run build && npm run preview -- --port $(FRONTEND_PORT) --strictPort

# Dump the whole database (structure + data) to sql/backup.sql for hand-in.
# Restore with:  mysql -u root < sql/backup.sql   (recreates airport_db)
backup:
	mysqldump -u root --databases airport_db --single-transaction --add-drop-table --set-gtid-purged=OFF > sql/backup.sql
	@echo "Wrote sql/backup.sql"

# Restore sql/backup.sql into airport_db. REPLACES the current tables and data.
loadbackup:
	@test -f sql/backup.sql || { echo "sql/backup.sql not found. Run 'make backup' first."; exit 1; }
	mysql -u root < sql/backup.sql
	@echo "Restored airport_db from sql/backup.sql"

$(VENV)/.installed: backend/requirements.txt
	python3 -m venv $(VENV)
	$(VENV)/bin/pip install -q -r backend/requirements.txt
	touch $@

frontend/node_modules: frontend/package.json
	cd frontend && npm install
	touch $@
