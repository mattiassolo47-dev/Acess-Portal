#!/bin/bash
set -e

if [ "$AUTO_MIGRATE" = "true" ]; then
    echo "Running database migrations..."
    alembic upgrade head
    echo "Migrations complete."
fi

exec uvicorn app.main:app --host 0.0.0.0 --port 8000
