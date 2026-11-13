# Kakehashi

A Japanese ⇄ English / French dictionary. Search by romaji, kana, kanji or English/French words; conjugated forms are recognised (食べなかった → 食べる).

Work in progress: see [docs/PLAN.md](docs/PLAN.md) for the roadmap.

## Requirements

- Node.js 24 (see `engines` in `package.json`)
- pnpm 10
- Docker (for PostgreSQL)

## Getting started

```bash
pnpm install
pnpm db:up          # start PostgreSQL 16 in Docker
pnpm db:migrate     # create the tables
```

Load the data (downloads ~160 MB from edrdg.org, GitHub, tatoeba.org and dumps.wikimedia.org; the import takes about three minutes):

```bash
pnpm import:download
pnpm import:all
```

The database URL defaults to the Docker instance (`postgres://kakehashi:kakehashi@localhost:5432/kakehashi`). Set `DATABASE_URL` to use another one.

### French machine translations (optional, free)

JMdict has French meanings for only part of the dictionary. The rest can be machine-translated from English by a local model, for free, through any OpenAI-compatible server: [MTPLX](https://github.com/youssofal/MTPLX) (fastest on Apple Silicon), Ollama, LM Studio or `mlx_lm.server`. Translations are stored apart from the dictionary tables, so they survive re-imports and are only computed once; the site labels them "machine translation".

```bash
brew install youssofal/mtplx/mtplx
mtplx start        # pick a model (e.g. Qwen3.5 9B on a 16 GB+ Mac) and start the server on port 8000
```

Then, in another terminal:

```bash
pnpm translate --dry-run                                  # how many entries
pnpm translate --model <model> --limit 30                 # try a small sample
pnpm translate --model <model>                            # all common words without French
pnpm translate --model <model> --base-url http://localhost:11434/v1   # with Ollama instead
pnpm translate --japanese --model <model>                 # English for the Wiktionary idioms (from their Japanese definitions)
```

Translations are saved in `data/translations/` (versioned): `pnpm translations:save` writes them from the database, and `pnpm import:all` (or `pnpm import:translations`) loads them back, so a new machine gets them without translating again.

The English translations of Wiktionary idioms (`pnpm translate --japanese`) are saved the same way, in `entries-en.jsonl`. They can also be translated by files, for an agent or a person: `pnpm translate --japanese --export <dir>`, then `pnpm translate --japanese --import <dir> --model <name>`.

`--model` is the model name as the server lists it (`/v1/models`). Progress is saved after each request: stop with Ctrl-C and run the same command again to continue.

Translations can also go through files, for a translator that is not a server (a person, or an agent such as Claude Code): `pnpm translate --export <dir> --limit 1000 [--redo]` writes the instructions and batches of 100 entries; the translator writes `out-NNN.json` next to each `batch-NNN.json`; `pnpm translate --import <dir> --model <name>` validates and saves them.

## Run the app

Once the data is imported, start the web app:

```bash
pnpm dev
```

Then open http://localhost:3000. Search with romaji, kana, kanji, English or French; switch the meaning language with the EN/FR toggle. Press `/` or ⌘K to jump to the search box.

The same data is served as a tRPC API at `/api/trpc` (`search`, `entry`, `kanji`), for the mobile app to come:

```bash
curl 'http://localhost:3000/api/trpc/search?input={"q":"neko"}'
```

You can also search from the terminal:

```bash
pnpm lookup 食べなかった
pnpm lookup chien --fr
```

## Update the data

One command downloads and imports every source (migrations, JMdict, kanji, example sentences, word frequency). It needs `unzip` for the frequency lists, and it takes a while:

```bash
pnpm data:update
```

Run it again to refresh the data; the imports are re-runnable. The static site is built from the same data with `pnpm export:static`.

## Deploy

There are two versions of the site, built from the same data:

- **Static (GitHub Pages)**: `apps/static`. Search runs in the browser on a JSON copy of the dictionary, so it needs no server. The `GitHub Pages` workflow builds the data in CI (download, import into a temporary PostgreSQL, export) and publishes it. Settings → Pages → Source must be "GitHub Actions".
- **Server**: `apps/web`, with the tRPC API and PostgreSQL. It runs on any Node 24 host:

```bash
pnpm install --frozen-lockfile
pnpm --filter @kakehashi/web build
pnpm --filter @kakehashi/web start     # listens on $PORT; set DATABASE_URL to the database
```

Accounts (saved lists and search history) need two more variables. `BETTER_AUTH_SECRET` signs the sessions: use a long random value in production (`openssl rand -base64 32`). `BETTER_AUTH_URL` is the public address of the site, e.g. `https://kakehashi.example.org`. Without the secret, sign-in works locally with a development secret and a warning.

To build the static version locally, after `pnpm import:all`:

```bash
pnpm export:static                          # writes apps/static/public/data (about 60 MB, git-ignored)
pnpm --filter @kakehashi/static build       # static site in apps/static/out
```

The exported files hold 3 example sentences per word (`SENTENCES_PER_ENTRY`, set to 0 for a smaller download).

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
| `apps/web` | Next.js web app (search with word details beside the results, kanji pages) and the HTTP API |
| `packages/api` | tRPC router shared by the web and mobile apps |
| `packages/core` | Script detection, romaji ⇄ kana, query normalisation, deinflection |
| `packages/db` | Drizzle schema, migrations, search queries |
| `packages/importer` | Download, parse and load JMdict, KANJIDIC2, KanjiVG and Tatoeba |
| `docker/` | docker-compose for PostgreSQL |

## Data sources

Every source is loaded by `packages/importer` (or, for machine translations, by `pnpm translate`) into PostgreSQL. The web app reads that database directly; the static site reads a JSON export of it.

```mermaid
flowchart LR
  subgraph Sources
    JM["JMdict<br/>words, senses, readings"]
    KD["KANJIDIC2<br/>kanji readings, meanings"]
    KV["KanjiVG<br/>stroke order, components"]
    TA["Tatoeba<br/>example sentences"]
    WT["ja.wiktionary<br/>idioms and proverbs"]
    LM["Local model<br/>French translations"]
    WK["WaniKani API<br/>read-only progress"]
  end

  IMP["packages/importer<br/>download, parse, load"]
  DB[("PostgreSQL<br/>entries, senses, kanji, sentences")]
  TR[("entry_translations<br/>data/translations/*.jsonl")]
  CORE["packages/core<br/>deinflection, romaji, search index"]

  JM --> IMP
  KD --> IMP
  KV --> IMP
  TA --> IMP
  WT --> IMP
  IMP --> DB
  LM --> TR
  TR -- "applyMachineTranslations" --> DB

  DB --> WEB["apps/web<br/>Next.js server and tRPC API"]
  DB -- "pnpm export:static" --> JSON["dictionary.json, kanji.json"]
  JSON --> STATIC["apps/static<br/>GitHub Pages"]
  CORE -. "search in the browser" .-> STATIC
  CORE -. "search on the server" .-> WEB

  WK --> INT["packages/integrations<br/>ProgressProvider (not in the UI yet)"]
```

| Source | Provides | Used by | Licence |
|---|---|---|---|
| JMdict | Words, senses in English and French, readings, frequency rank | Search, word pages, both apps | CC BY-SA 4.0 |
| KANJIDIC2 | Kanji readings, meanings, grade, JLPT, frequency | Kanji pages, word pages | CC BY-SA 4.0 |
| KanjiVG | Stroke order, component trees | Kanji pages, stroke animation, similar kanji | CC BY-SA 3.0 |
| Tatoeba | Example sentences with English and French translations | Word pages | CC BY 2.0 FR |
| ja.wiktionary | Japanese idioms and proverbs that JMdict does not have (about 260): reading, Japanese definition, English and French from the page or the local model | Search, word pages (the Japanese definition is shown as a note) | CC BY-SA (see ja.wiktionary.org) |
| BCCWJ word list (NINJAL) | Newspaper word frequency (normalised share of the newspaper sample) | Word pages | Free for research and education (see clrd.ninjal.ac.jp/bccwj) |
| Jiten frequency lists | Anime and novel word frequency (rank) | Word pages | CC BY-SA 4.0 (see jiten.moe) |
| JmdictFurigana | Where each kanji reading is in a word (e.g. 手招く, 今日) | Word pages, both apps | CC BY-SA 4.0 (see github.com/Doublevil/JmdictFurigana) |
| Local model | French machine translations of entries and kanji meanings, labelled as such | Both apps, when JMdict has no French | Model output, see the model's licence |
| WaniKani | Learning progress (read-only, planned for the account page) | Not connected to the UI yet | Service terms |

## Data licences

- [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) and [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) by the Electronic Dictionary Research and Development Group, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [KanjiVG](https://kanjivg.tagaini.net) by Ulrich Apel, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Example sentences from [Tatoeba](https://tatoeba.org), [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)
- Idioms and proverbs from [ja.wiktionary](https://ja.wiktionary.org), CC BY-SA (check the version on the page's licence notice)
