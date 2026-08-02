# Stage 1: Dependencies
FROM node:20-slim AS deps
# Install build essentials for native modules (e.g. lightningcss)
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install

# Stage 2: Development / Runtime (used by docker-compose.yml for hot reload)
FROM node:20-slim AS runner
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# Stage 3: Production build
# NEXT_PUBLIC_* values are inlined at build time, so the public API URL must be
# provided as a build arg (see docker-compose.prod.yml).
FROM node:20-slim AS builder
WORKDIR /app
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PASSWORD_RESET_ENABLED=false
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_PASSWORD_RESET_ENABLED=$NEXT_PUBLIC_PASSWORD_RESET_ENABLED
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 4: Production runtime
FROM node:20-slim AS prod
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./next.config.ts
# node:20 ships a non-root `node` user (uid 1000) — run as it.
RUN chown -R node:node /app
USER node
EXPOSE 3000
CMD ["npm", "start"]
