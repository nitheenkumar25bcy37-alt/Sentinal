#!/bin/sh
set -eu
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 --set password="$APP_PASSWORD" <<'SQL'
CREATE ROLE sentinal_runtime LOGIN NOBYPASSRLS NOSUPERUSER PASSWORD :'password';
SQL
