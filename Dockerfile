# Web app (Next.js) for a Node host. Build from the repository root:
#   docker build -t kakehashi-web .
# Run with DATABASE_URL pointing at the PostgreSQL database (see docker/server.compose.yml).
FROM node:24-bookworm-slim

RUN corepack enable
WORKDIR /app

COPY . .
RUN pnpm install --frozen-lockfile
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @kakehashi/web build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["pnpm", "--filter", "@kakehashi/web", "start"]
