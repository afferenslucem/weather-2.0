# AGENTS.md

This repository contains a React Router SSR frontend and a NestJS backend. Follow the instructions in [weather-frontend/AGENTS.md](weather-frontend/AGENTS.md) and [weather-backend/AGENTS.md](weather-backend/AGENTS.md) for changes within each app.

## Development and verification

- Use the Node.js version from `.nvmrc`. Install dependencies with `npm ci` in each app directory.
- Use `dev.example` as the reference for local configuration. Keep actual credentials in the environment or the root `.env`.
- Update both the frontend client and backend HTTP tests when changing an API contract. Browser API calls use same-origin routes on the frontend, which forwards the method, path, body, and selected headers to the backend.
- GitHub Actions builds both apps and runs the backend unit and HTTP end-to-end suites. Run `npm test` in `weather-frontend/` for frontend changes.

## Docker and production

- Run Compose from the repository root. `docker-compose.yml` builds the apps locally. Production uses `docker compose -f docker-compose.yml -f compose.prod.yml` to pull the frontend and backend images from GHCR.
- The production override inherits PostgreSQL, Redis, named volumes, and dependency health checks from the base file. The frontend calls `http://backend:3000` on the Compose network. The host ports for the frontend and backend are `127.0.0.1:4173` and `127.0.0.1:43000`.
- CI publishes both images after successful checks on a push to `master`. It publishes `latest` and `sha-<full commit SHA>`. For a change to an API contract, deploy the frontend and backend from the same revision. If `WEATHER_IMAGE_TAG` is set, update it before applying the production Compose configuration.
