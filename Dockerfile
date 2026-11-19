# Web app (Next.js) for a Node host. Build from the repository root:
#   docker build -t kakehashi-web .
# Run with DATABASE_URL pointing at the PostgreSQL database (see docker/server.compose.yml).
FROM node:24-bookworm-slim

# unzip: the word-frequency download (pnpm download:frequency) extracts zip archives.
RUN apt-get update && apt-get install -y --no-install-recommends unzip \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

COPY . .
# Path prefix when served under a sub-path behind a reverse proxy (e.g. /japanese/kakehashi).
# Next.js reads it when building and again when starting, so it stays in the environment.
ARG BASE_PATH=""
ENV BASE_PATH=$BASE_PATH
# Version shown in the footer (number of commits); the build context has no .git to count them.
ARG APP_VERSION=""
ENV APP_VERSION=$APP_VERSION
# The pnpm store lives in a build cache, so the install is quick even when the source changed.
RUN --mount=type=cache,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store
ENV NEXT_TELEMETRY_DISABLED=1
# Better Auth refuses the default secret in production, and the build evaluates it. The placeholder
# only exists for this RUN line (it is not an ENV, so it is not in the image); the real secret is
# given at runtime (docker/server.compose.yml).
RUN BETTER_AUTH_SECRET=build-only-placeholder pnpm --filter @kakehashi/web build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["pnpm", "--filter", "@kakehashi/web", "start"]
