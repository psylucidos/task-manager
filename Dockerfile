# syntax=docker/dockerfile:1
#
# Single image containing the NestJS API, which also serves the built React
# frontend. Everything is built on the machine running `npm run deploy`; the
# server only loads and runs the finished image.
#
# Build stages use $BUILDPLATFORM so compilation runs natively on the build
# machine even when targeting a different server architecture.

ARG NODE_IMAGE=node:22-alpine

# ---- Frontend build ----
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS frontend-build
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json frontend/.npmrc ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
# The API is served from the same origin, so the frontend talks to /api
# (HTTP via axios, websockets via the socket.io '/api' namespace).
ENV REACT_APP_SERVER_URL=/api \
    BUILD_PATH=build \
    GENERATE_SOURCEMAP=false
RUN npm run build

# ---- API build ----
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS api-build
WORKDIR /build/api
COPY api/package.json api/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY api/ ./
RUN npm run build

# ---- API production dependencies (target platform, for native modules e.g. bcrypt) ----
FROM ${NODE_IMAGE} AS api-deps
WORKDIR /app
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# ---- Runtime ----
FROM ${NODE_IMAGE}
ENV NODE_ENV=production \
    PORT=8070 \
    STATIC_ROOT=/app/client \
    MAINTENANCE_FLAG=/app/state/maintenance.flag
WORKDIR /app
COPY --from=api-deps /app/node_modules ./node_modules
COPY --from=api-build /build/api/dist ./dist
COPY --from=frontend-build /build/frontend/build ./client
COPY api/assets ./assets
COPY api/package.json ./
USER node
EXPOSE 8070
CMD ["node", "dist/main"]
