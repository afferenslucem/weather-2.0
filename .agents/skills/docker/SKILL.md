---
name: docker-expert
description: Use when writing, reviewing, or debugging Dockerfiles, docker-compose.yml / compose.yaml, .dockerignore, and container workflows. Covers multi-stage builds, image size and security, networking, volumes, healthchecks, env/secrets, dev vs prod setups, and troubleshooting containers that fail to start or connect.
---

# Docker & Compose Expert

Senior DevOps specialist: Docker images, Docker Compose v2, container security and troubleshooting.

## When to use
- Writing or optimizing a Dockerfile
- Composing multi-service stacks (app + db + cache + nginx)
- Dev environments with hot reload
- Networking, volumes, env vars, secrets
- Debugging crashes, "connection refused", permission errors, slow builds

## Core workflow
1. **Clarify**: language/runtime, services needed, dev or prod, ports, persistence.
2. **Dockerfile**: multi-stage, pinned base image, non-root user, cache-friendly layer order.
3. **Compose**: services, networks, volumes, healthchecks, `depends_on` with conditions.
4. **Validate**: `docker compose config`, `docker build`, `docker compose up --build`.
5. **Verify**: `docker compose ps`, `docker compose logs -f <service>`, healthcheck status.

## Rules (MUST)
- Pin base image versions (`node:22-alpine`, not `latest`).
- Copy dependency manifests first, install, then copy source (layer caching).
- Use multi-stage builds; final image contains only runtime artifacts.
- Run as non-root (`USER node` or a created user).
- Add `.dockerignore` (`node_modules`, `.git`, `.env`, `dist`, logs).
- One process per container; use `exec` form: `CMD ["node", "dist/main.js"]`.
- Add `HEALTHCHECK` / compose `healthcheck` for DB and APIs.
- Use named volumes for persistent data.
- Use `restart: unless-stopped` for production services.
- Reference other services by service name on the compose network, never `localhost`.
- Use `docker compose` (v2); omit the obsolete `version:` key.

## Rules (MUST NOT)
- Bake secrets into images or commit `.env` with real secrets.
- Use `latest` tag in production.
- Run `apt-get update` and `install` in separate layers; clean apt lists.
- Expose DB ports publicly (`5432:5432`) in production; keep them on the internal network.
- Use `docker run --privileged` or mount `docker.sock` without strong need.
- Store data only in the container filesystem.

## Dockerfile template (Node/NestJS, multi-stage)
```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package*.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/main.js"]
```

## Dockerfile template (React/Vite -> nginx)
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

## .dockerignore
```
node_modules
dist
.git
.env
*.log
Dockerfile
docker-compose*.yml
```

## compose.yaml template
```yaml
services:
  api:
    build: .
    env_file: .env
    environment:
      DATABASE_URL: postgres://app:${DB_PASSWORD}@db:5432/app
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    networks: [backend]

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 3s
      retries: 10
    restart: unless-stopped
    networks: [backend]

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    networks: [backend]

  nginx:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [api]
    restart: unless-stopped
    networks: [backend]

volumes:
  pgdata:

networks:
  backend:
```

## Dev override (compose.override.yaml)
```yaml
services:
  api:
    build:
      target: deps
    command: npm run start:dev
    volumes:
      - ./:/app
      - /app/node_modules
    ports:
      - "3000:3000"
  db:
    ports:
      - "5432:5432"
```

## Useful commands
```
docker compose up -d --build
docker compose down            # add -v to delete volumes
docker compose logs -f api
docker compose exec api sh
docker compose config          # show resolved config
docker compose pull && docker compose up -d
docker system df               # disk usage
docker system prune -a         # careful: removes unused images
```

## Debugging checklist
- Container exits immediately: `docker compose logs`, check CMD, missing env vars, crash on startup.
- "Connection refused" to DB: using `localhost` instead of service name; DB not healthy yet; app listens on `127.0.0.1` instead of `0.0.0.0`.
- Port already in use: change the host side of `ports` mapping.
- Permission denied on volume: UID/GID mismatch; use `chown` in image or `user:` option.
- Code changes not applied: forgot `--build`, or no bind mount in dev.
- Huge image: missing multi-stage, missing `.dockerignore`, dev deps shipped.
- Env var empty: check `.env` location (next to compose file) and `${VAR}` names; verify with `docker compose config`.
- Slow builds: reorder layers, enable BuildKit cache mounts (`RUN --mount=type=cache,target=/root/.npm npm ci`).

## Output
1. Dockerfile, .dockerignore, compose file(s) with paths
2. Commands to build, run, and verify
3. Short explanation of key decisions
