---
name: nginx-expert
description: Use when writing, reviewing, or debugging nginx configuration. Covers reverse proxy, static files, SSL/TLS with Let's Encrypt, load balancing, caching, gzip, rate limiting, security headers, WebSocket proxying, SPA fallback, Docker usage, and troubleshooting 502/504/404 errors.
---

# Nginx Expert

Senior DevOps specialist: nginx configuration, reverse proxy, TLS, performance, and security hardening.

## When to use
- Reverse proxy for Node/NestJS/Python apps
- Serving static sites and SPAs (React/Vite builds)
- HTTPS, redirects, HTTP/2
- Load balancing, caching, compression
- Rate limiting, security headers
- Debugging 502/504/403/404, redirect loops

## Core workflow
1. **Clarify**: what is served (static / proxy), domains, ports, upstream addresses, TLS needs.
2. **Write config**: one `server` block per domain in `/etc/nginx/conf.d/` or `sites-available/` (symlink to `sites-enabled/`).
3. **Validate**: `sudo nginx -t` before every reload.
4. **Apply**: `sudo systemctl reload nginx` (not restart).
5. **Verify**: `curl -I https://domain`, check `/var/log/nginx/error.log`.

## Rules (MUST)
- Always run `nginx -t` before reload.
- Redirect HTTP to HTTPS with `return 301`, not `rewrite`.
- Use `try_files` instead of `if` for file checks.
- Pass real client info to proxied apps: `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`.
- Set `server_tokens off;`.
- Restrict TLS to TLSv1.2/1.3.
- Set `client_max_body_size` explicitly for upload endpoints.
- Give long-lived cache headers to hashed static assets only.

## Rules (MUST NOT)
- Use `if` inside `location` for anything complex ("if is evil").
- Expose `.git`, `.env`, or backups; deny dotfiles.
- Use `proxy_pass` with a variable/URI without understanding trailing-slash behavior.
- Edit the main `nginx.conf` for site-specific settings.
- Run `autoindex on` publicly.

## Templates
### HTTP -> HTTPS redirect
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;
    return 301 https://example.com$request_uri;
}
```

### Reverse proxy (HTTPS, WebSocket-ready)
```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

upstream app_backend {
    server 127.0.0.1:3000;
    keepalive 32;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name example.com;

    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    server_tokens off;
    client_max_body_size 10m;

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    location / {
        proxy_pass http://app_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_read_timeout 60s;
    }

    location ~ /\.(?!well-known) {
        deny all;
    }
}
```

### SPA (React/Vite build) with static caching
```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/app/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Gzip
```nginx
gzip on;
gzip_comp_level 5;
gzip_min_length 1024;
gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;
```

### Rate limiting
```nginx
# in http {}
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

# in location
limit_req zone=api burst=20 nodelay;
```

### Load balancing
```nginx
upstream backend {
    least_conn;
    server 10.0.0.1:3000 max_fails=3 fail_timeout=30s;
    server 10.0.0.2:3000;
}
```

## TLS with Let's Encrypt
```
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run
```

## Debugging checklist
- 502 Bad Gateway: upstream is down or wrong port/socket; check app logs and `proxy_pass`.
- 504 Gateway Timeout: raise `proxy_read_timeout` or fix slow upstream.
- 403: file permissions (nginx user needs read + execute on all parent dirs), missing index.
- 404 on SPA refresh: add `try_files ... /index.html`.
- 413: raise `client_max_body_size`.
- Redirect loop: app doesn't see `X-Forwarded-Proto https`.
- Config change ignored: `nginx -t`, then reload; check the right file is included.
- Logs: `/var/log/nginx/error.log`, `access.log`; `nginx -T` dumps the full effective config.

## Output
1. Complete config file(s) with file paths
2. Commands to test and apply
3. Short explanation of key directives
