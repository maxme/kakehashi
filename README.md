# Kakehashi

A Japanese ⇄ English / French dictionary. Search by romaji, kana, kanji or English/French words; conjugated forms are recognised (食べなかった → 食べる).

Work in progress: see [docs/PLAN.md](docs/PLAN.md) for the roadmap.

## Requirements

- Node.js 24 (pnpm downloads it automatically via `.npmrc`)
- pnpm 10
- Docker (for PostgreSQL)

## Getting started

```bash
pnpm install
pnpm db:up          # start PostgreSQL 16 in Docker
pnpm db:migrate     # create the tables
```

Load the dictionary (downloads JMdict, ~22 MB, from edrdg.org; the import takes about a minute):

```bash
pnpm import:download
pnpm import:jmdict
```

The database URL defaults to the Docker instance (`postgres://kakehashi:kakehashi@localhost:5432/kakehashi`). Set `DATABASE_URL` to use another one.

## Run the app

The web and mobile apps are not built yet (phases 3 and 6 of the plan). For now, try the dictionary from the command line once the data is imported:

```bash
pnpm lookup neko
pnpm lookup 食べなかった
pnpm lookup chien --fr
```

```
食べる、喰べる 【たべる】  (食べる: past + negative)
  1. to eat
  2. to live on (e.g. a salary); to live off; to subsist on
```

`--fr` shows French meanings and searches French words; the default is English.

## Testing

```bash
pnpm test        # all tests
pnpm typecheck
pnpm lint
```

Unit tests (`packages/core`) need nothing else. Integration tests (`packages/importer`) need the Docker PostgreSQL to be running (`pnpm db:up`): they create a scratch `kakehashi_test` database and load a small dictionary sample from `packages/importer/fixtures/`.

Run a single package:

```bash
pnpm --filter @kakehashi/core test
```

## Project layout

| Path | Contents |
|---|---|
| `packages/core` | Script detection, romaji ⇄ kana, query normalisation, deinflection |
| `packages/db` | Drizzle schema, migrations, search queries |
| `packages/importer` | JMdict download, parser and loader |
| `docker/` | docker-compose for PostgreSQL |

## Data licences

Dictionary data comes from [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) by the Electronic Dictionary Research and Development Group, used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
