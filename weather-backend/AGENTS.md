# AGENTS.md

## Backend module structure

The backend uses NestJS 12, the Express adapter, TypeORM with PostgreSQL, and Zod. `src/main.ts` starts the app on `PORT` (3000 by default). `src/app.module.ts` wires configuration, persistence, the global `StandardSchemaValidationPipe`, and the feature modules.

```text
src/
  main.ts
  app.module.ts
  config/           Environment schema and typed configuration
  database/         TypeORM CLI data source, migrations, and city import
  domain/           TypeORM entities shared across features
  auth/             Basic Auth login, JWT cookie, and reusable route guard
    domain/         Auth types and constants
    services/       Credential and token handling
    guards/         AuthGuard and the colocated @Public() decorator
  city/             City lookup and search with saved coordinates
    domain/         City DTOs and Zod schemas
    services/       City service and repository
  suggestion/       Published city suggestions and admin endpoints
  redis/            Redis connection provider
  cache/            Shared Redis-backed cache service
  logging/          Request logging and request context
  health-check/     Health endpoint
  weather/          Current weather and five-day forecast by saved city ID
    domain/         Public weather response DTOs
    services/       Weather service and Axios client for OpenWeatherMap
test/               HTTP end-to-end tests
```

- Keep each feature's Nest module and controller at the feature root. Add `domain/`, `services/`, or `guards/` when the feature needs them. A small feature such as `health-check` can stay flat.
- Keep feature DTOs, validation schemas, method input and result types, and feature constants in its own `domain/`. Keep providers and repositories in `services/`, and reusable guards with their companion decorators in `guards/`.
- Provide `index.ts` at each feature root and in its `domain/` and `services/` directories when present. Re-export symbols used by other modules from the feature root, and import them through that entry point, including in tests. Use local entry points across directories within a feature and direct imports between files in the same directory.
- The backend uses ESM. Import feature entry points with `index.ts`. TypeScript rewrites relative `.ts` imports to `.js` during the build.

## Method decomposition

- Keep controller handlers, guard entry points, and service methods readable as a sequence of named operations. Extract a cohesive block into a private method when it has its own purpose, such as loading configuration, parsing input, or checking a precondition. Name the method for what it does.
- Keep the implementation and its related checks together. `readBasicAuthHeader()` matches, decodes, and validates the Base64 header. `hasValidSession()` finds the JWT in the cookie header and delegates verification to `verifyToken()`. `AuthGuard` returns `401` for invalid sessions, while `GET /auth/me` returns `403`.
- Keep related configuration values in a typed structure. Load stable values through a named method called by the constructor, as `AuthService` does with `loadCredentials()`. Give configuration validation its own method, such as `readSigningConfig()`.
- For a stable derived value that may be needed repeatedly, use a private cache field and a getter that computes it on first access. `expectedCredentialsHash` caches the configured credentials hash for the lifetime of the service. The hash of submitted credentials is calculated per request.
- Write `public` explicitly on public class methods and getters. Declare return types explicitly, including `void` and `Promise<void>`.
- Separate statements inside blocks with blank lines. Group related variable declarations and calls. Add a blank line before a return, a control-flow statement, a class declaration, or a standalone statement that creates an instance when another statement precedes it.

## Configuration and HTTP

- Read application settings through `ConfigService` and validate them in `src/config/environment.ts`. The app loads `.env` from the repository root. Update `dev.example` and the backend environment in `docker-compose.yml` when adding settings those entry points need.
- Use feature-local Zod schemas with `StandardSchemaValidationPipe`, for example `@Body({ schema })` and `@Param('id', { schema })`.
- Use TypeORM migrations for schema changes. The app has automatic schema synchronization disabled. Run existing migrations with `npm run migration:run`. In Docker, `start.sh` runs migrations and the city import before starting the API.
- `POST /cities/search` accepts search filters in a JSON body and the optional `withRelations` URL parameter. A successful search returns `200`.
- `POST /auth/login` reads Basic Auth credentials configured through `AUTH_USERNAME` and `AUTH_PASSWORD`. `JwtService` from `@nestjs/jwt` signs and verifies tokens with `APPLICATION_SALT`. Login sets the `access_token` cookie, `GET /auth/me` checks it, and `POST /auth/logout` clears it. The production image sets `NODE_ENV=production`, which enables the cookie's `Secure` flag and requires HTTPS for browser sessions.
- To protect a controller, import `AuthModule` into its feature module and apply `@UseGuards(AuthGuard)` to the controller. Mark individual public handlers on guarded controllers with `@Public()`.

## Weather integration

- Weather routes accept `cityId` and resolve saved coordinates through `CityService`. Reuse `CoordinateDTO` when passing coordinates to the weather service.
- `OWMClient` owns OpenWeatherMap requests, response validation, and upstream errors. Read `OPEN_WEATHER_MAP_API_KEY` through the validated environment configuration.
- Map provider fields to public DTOs with `class-transformer`. Use descriptive field names and expose only fields in the [weather API contract](src/weather/README.md).

## Verification

Run commands from `weather-backend/`.

- `npm run build` compiles the backend.
- `npm run lint` runs type-aware Oxlint.
- `npm test` runs colocated Vitest `*.spec.ts` tests.
- `npm run test:e2e` runs the Supertest HTTP suite in `test/`.

Follow task-specific testing instructions. Otherwise, add focused coverage for changed behavior and extend the existing HTTP suite when changing routing, guards, or request validation.

For framework details, use the [NestJS documentation index](https://docs.nestjs.com/llms.txt). Check the existing NestJS integrations before adding a dependency.
