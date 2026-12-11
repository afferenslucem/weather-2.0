#!/bin/sh
(
    set -eu
    : "${WEATHER_DB_PASSWORD:?Set WEATHER_DB_PASSWORD in .env}"
    : "${WEATHER_DB_NAME:?Set WEATHER_DB_NAME in .env}"

    psql --no-psqlrc --set=ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres <<'SQL'
\getenv weather_password WEATHER_DB_PASSWORD
\getenv weather_database WEATHER_DB_NAME

CREATE ROLE "weather-owner" WITH LOGIN PASSWORD :'weather_password';
CREATE DATABASE :"weather_database" OWNER "weather-owner";
SQL
)
