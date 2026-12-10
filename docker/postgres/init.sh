#!/bin/sh
(
    set -eu
    : "${WEATHER_DB_PASSWORD:?Set WEATHER_DB_PASSWORD in .env}"

    psql --no-psqlrc --set=ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres <<'SQL'
\getenv weather_password WEATHER_DB_PASSWORD

CREATE ROLE "weather-owner" WITH LOGIN PASSWORD :'weather_password';
CREATE DATABASE weather OWNER "weather-owner";
SQL
)
