#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
until pg_isready -h "$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\).*/\1/p')" \
                -p "$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')" \
                -U "$(echo $DATABASE_URL | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')" 2>/dev/null; do
  if command -v nc >/dev/null 2>&1; then
    DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\).*/\1/p')
    DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')
    until nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; do
      echo "Waiting for PostgreSQL connection..."
      sleep 2
    done
    break
  fi
  sleep 2
done
echo "PostgreSQL is ready."

echo "Running Prisma migrations..."
npx prisma migrate deploy

if [ "$NODE_ENV" = "development" ]; then
  echo "Seeding database..."
  npx prisma db seed || echo "Seed already applied or failed (non-fatal)"
fi

echo "Starting application..."
exec "$@"
