# Kakehashi

Japanese ⇄ English / French dictionary: search by romaji, hiragana, katakana, kanji or EN/FR words; kanji decomposition; example sentences; user accounts with saved word lists and search history; read-only progress sync from WaniKani and Bunpro.

Full design plan: [docs/PLAN.md](docs/PLAN.md) (keep it updated as phases land).

## Stack

- pnpm workspaces + Turborepo, TypeScript everywhere (strict, `noUncheckedIndexedAccess`).
- `apps/web`: Next.js (App Router), Tailwind, shadcn/ui; also hosts the tRPC API.
- `apps/mobile`: Expo (expo-router), same tRPC API.
- PostgreSQL 16 (`pg_trgm`, `unaccent`) via Drizzle ORM. Auth: Better Auth. Background jobs: pg-boss.
- Lint/format: Biome. Tests: Vitest (unit/integration), Playwright (web E2E).

## Layout

```
apps/web, apps/mobile
packages/core          pure shared logic: script detection, kana/romaji (wanakana), query normalization, deinflection
packages/db            Drizzle schema, migrations, queries
packages/api           tRPC routers
packages/auth          Better Auth config
packages/integrations  WaniKani / Bunpro `ProgressProvider` connectors (read-only)
packages/importer      CLI importing JMdict, KANJIDIC2, KRADFILE, KanjiVG, Tatoeba
packages/ui-tokens     design tokens shared by web and mobile
docker/                docker-compose (postgres; later web + worker)
```
Internal packages are consumed from source (`"exports": "./src/index.ts"`), no build step.

Web app (`apps/web`) uses Next.js 16 with Cache Components: read `apps/web/AGENTS.md` and the docs in
`node_modules/next/dist/docs/` before changing it. Data that reads cookies/params/the DB must sit inside
`<Suspense>`; dictionary queries go through the `"use cache"` helpers in `src/lib/data.ts`.

## Commands

```sh
pnpm install
pnpm dev            # web app on http://localhost:3000
pnpm db:up          # start Postgres in Docker
pnpm db:generate    # generate Drizzle migration from schema
pnpm db:migrate     # apply migrations
pnpm test           # all Vitest suites (turbo)
pnpm typecheck
pnpm lint           # biome check
pnpm --filter @kakehashi/core test   # single package
pnpm import:download # fetch JMdict into data/raw/
pnpm import:all      # load everything into Postgres (re-runnable); or import:jmdict, import:kanji
pnpm lookup <query> [--fr]   # search from the CLI (not `pnpm search`: that is a pnpm built-in)
pnpm account set-password <email>          # new password from a hidden prompt (or stdin); signs the account out everywhere
pnpm account set-role <email> <user|admin>
pnpm translate --model <name> [--base-url URL] [--scope common|all] [--limit N] [--dry-run]   # French machine translations with a local model (MTPLX/Ollama, OpenAI-compatible)
pnpm translate --export <dir> | --import <dir> --model <name>   # same, through files (e.g. a Claude Code subagent); --kanji for kanji meanings
pnpm translations:save / pnpm import:translations   # machine translations <-> data/translations/*.jsonl (versioned)
```
`DATABASE_URL` defaults to the Docker Postgres (`DEFAULT_DATABASE_URL` in `packages/db`); set it elsewhere.
Integration tests (`packages/importer`) need that Postgres running; they use a scratch `kakehashi_test` database.

Node is pinned to 24 via `engines` in the root `package.json` (Vercel reads it too): Node 22.7 has a UTF-8 `Buffer.write` bug that corrupts large Postgres inserts.

## Conventions

- `packages/core` must stay pure (no DB, no Node-only APIs) so it runs on web, mobile and server.
- Japanese readings are stored and compared in hiragana; romaji is precomputed with `kanaToRomaji`.
- Gloss language is `en` | `fr`; never assume English only in queries or UI.
- Integrations are read-only: never write to WaniKani/Bunpro. API tokens are stored encrypted (AES-GCM).
- Dictionary data is CC BY-SA / CC BY: keep attributions on the licences page when adding a source.
- Raw downloaded dictionary files go in `data/raw/` (git-ignored).
- Add tests for any change to search, romaji or deinflection logic.
- Machine translations live in `entry_translations` (survives re-imports) and are copied into
  `glosses` with `machine = true` by `applyMachineTranslations`; always label them in the UI. See docs/TRADUCTIONS-FR.md.

--

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
