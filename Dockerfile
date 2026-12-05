# --- Build stage -----------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Runtime stage -----------------------------------------------------------
FROM nginx:1.27-alpine

# wget isn't guaranteed on the base image and the HEALTHCHECK below needs it.
RUN apk add --no-cache wget

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY deploy/github-proxy.conf /etc/nginx/snippets/github-proxy.conf
# Runs at container start and turns the GITHUB_TOKEN runtime env var into the
# proxy's Authorization header. Set GITHUB_TOKEN as a runtime variable only -
# it's not needed (or wanted) at build time.
COPY deploy/40-github-auth.sh /docker-entrypoint.d/40-github-auth.sh
RUN chmod 755 /docker-entrypoint.d/40-github-auth.sh

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:80/ > /dev/null || exit 1
