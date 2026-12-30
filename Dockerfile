ARG FARAZ_DOCKER_TARGET=backend

FROM node:24.17.0-bookworm-slim@sha256:862263c612aa437e3037674b85419622a9d93bff80aa1eee5398dfe686375532 AS base
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
WORKDIR /workspace
RUN npm install --global pnpm@11.9.0 --no-audit --no-fund
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/immigration/package.json apps/immigration/package.json
COPY apps/immigration-admin/package.json apps/immigration-admin/package.json
COPY apps/backend/package.json apps/backend/package.json
RUN pnpm install --frozen-lockfile --store-dir=/pnpm/store

FROM dependencies AS build
ENV NX_DAEMON=false FARAZ_STANDALONE=1
COPY . .

FROM build AS immigration-build
RUN pnpm nx build immigration

FROM build AS immigration-admin-build
RUN pnpm nx build immigration-admin

FROM build AS backend-build
RUN pnpm nx build backend && \
    pnpm --filter @faraz/backend deploy --prod --legacy --store-dir=/pnpm/store /backend-runtime

FROM base AS immigration
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=immigration-build --chown=node:node /workspace/apps/immigration/.next/standalone/ ./
COPY --from=immigration-build --chown=node:node /workspace/apps/immigration/.next/static/ ./apps/immigration/.next/static/
COPY --from=immigration-build --chown=node:node /workspace/apps/immigration/public/ ./apps/immigration/public/
USER node
EXPOSE 3000
CMD ["node", "--max-semi-space-size=8", "apps/immigration/server.js"]

FROM base AS immigration-admin
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3001
WORKDIR /app
COPY --from=immigration-admin-build --chown=node:node /workspace/apps/immigration-admin/.next/standalone/ ./
COPY --from=immigration-admin-build --chown=node:node /workspace/apps/immigration-admin/.next/static/ ./apps/immigration-admin/.next/static/
COPY --from=immigration-admin-build --chown=node:node /workspace/apps/immigration/public/guides/ ./apps/immigration-admin/public/guides/
USER node
EXPOSE 3001
CMD ["node", "apps/immigration-admin/server.js"]

FROM base AS backend
ENV NODE_ENV=production API_HOST=0.0.0.0 API_PORT=3333 BLOG_DATA_DIR=/app/data
WORKDIR /app
RUN install -d -o node -g node /app/data
COPY --from=backend-build --chown=node:node /backend-runtime/package.json ./
COPY --from=backend-build --chown=node:node /backend-runtime/node_modules/ ./node_modules/
COPY --from=backend-build --chown=node:node /workspace/apps/backend/dist/ ./dist/
USER node
EXPOSE 3333
CMD ["node", "--max-semi-space-size=4", "--enable-source-maps", "dist/main.js"]

# Railway builds the final stage. Compose selects its runtime targets directly.
FROM ${FARAZ_DOCKER_TARGET} AS railway
