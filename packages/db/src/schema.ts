import type { ComponentNode } from "@kakehashi/core";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const glossLang = pgEnum("gloss_lang", ["en", "fr"]);
export const provider = pgEnum("provider", ["wanikani", "bunpro"]);
export const progressKind = pgEnum("progress_kind", ["vocab", "kanji", "grammar"]);

// ---------- Dictionary (JMdict) ----------

/** One JMdict entry; `id` is the JMdict ent_seq. */
export const entries = pgTable("entries", {
  id: integer("id").primaryKey(),
  /** Lower is more common; derived from JMdict priority tags. */
  rank: integer("rank").notNull().default(1000),
  jlpt: smallint("jlpt"),
});

export const entryKanji = pgTable(
  "entry_kanji",
  {
    id: serial("id").primaryKey(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    text: text("text").notNull(),
    priority: text("priority").array().notNull().default(sql`'{}'`),
    info: text("info").array().notNull().default(sql`'{}'`),
  },
  (t) => [
    index("entry_kanji_text_idx").on(t.text),
    index("entry_kanji_text_trgm_idx").using("gin", sql`${t.text} gin_trgm_ops`),
    index("entry_kanji_entry_idx").on(t.entryId),
  ],
);

export const entryReadings = pgTable(
  "entry_readings",
  {
    id: serial("id").primaryKey(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    /** Reading as written in JMdict (may be katakana). */
    text: text("text").notNull(),
    /** Reading normalised to hiragana, used for matching. */
    hiragana: text("hiragana").notNull(),
    romaji: text("romaji").notNull(),
    /** Forgiving spelling key (looseKana), for typos such as "konichiwa" or "dozo". */
    loose: text("loose").notNull().default(""),
    noKanji: boolean("no_kanji").notNull().default(false),
    /** Restricts this reading to some kanji forms; empty = all. */
    restrictTo: text("restrict_to").array().notNull().default(sql`'{}'`),
    priority: text("priority").array().notNull().default(sql`'{}'`),
  },
  (t) => [
    index("entry_readings_hiragana_idx").on(t.hiragana),
    index("entry_readings_romaji_idx").on(t.romaji),
    index("entry_readings_loose_idx").on(t.loose),
    index("entry_readings_hiragana_trgm_idx").using("gin", sql`${t.hiragana} gin_trgm_ops`),
    index("entry_readings_entry_idx").on(t.entryId),
  ],
);

export const senses = pgTable(
  "senses",
  {
    id: serial("id").primaryKey(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    partsOfSpeech: text("parts_of_speech").array().notNull().default(sql`'{}'`),
    fields: text("fields").array().notNull().default(sql`'{}'`),
    misc: text("misc").array().notNull().default(sql`'{}'`),
    info: text("info"),
  },
  (t) => [index("senses_entry_idx").on(t.entryId)],
);

export const glosses = pgTable(
  "glosses",
  {
    id: serial("id").primaryKey(),
    senseId: integer("sense_id")
      .notNull()
      .references(() => senses.id, { onDelete: "cascade" }),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    lang: glossLang("lang").notNull(),
    position: smallint("position").notNull(),
    text: text("text").notNull(),
    /** Machine-translated from the English senses (see entryTranslations). */
    machine: boolean("machine").notNull().default(false),
    /** The model that made a machine translation, as the local server names it. */
    machineModel: text("machine_model"),
  },
  (t) => [
    index("glosses_entry_idx").on(t.entryId),
    index("glosses_sense_idx").on(t.senseId),
    index("glosses_lower_idx").on(t.lang, sql`lower(${t.text})`),
    index("glosses_en_fts_idx")
      .using("gin", sql`to_tsvector('english', kakehashi_unaccent(${t.text}))`)
      .where(sql`${t.lang} = 'en'`),
    index("glosses_fr_fts_idx")
      .using("gin", sql`to_tsvector('french', kakehashi_unaccent(${t.text}))`)
      .where(sql`${t.lang} = 'fr'`),
  ],
);

/**
 * Machine translations of an entry's English senses, kept apart from the JMdict tables so
 * they survive re-imports (and are only paid for once). `sourceHash` identifies the
 * English text they were made from: when JMdict changes it, the translation is stale.
 * They are copied into senses/glosses (machine = true) after each import.
 */
export const entryTranslations = pgTable(
  "entry_translations",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    lang: glossLang("lang").notNull(),
    sourceHash: text("source_hash").notNull(),
    /** Glosses for each English sense, in the same order. */
    senses: jsonb("senses").$type<string[][]>().notNull(),
    model: text("model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.entryId, t.lang] })],
);

// ---------- Kanji (KANJIDIC2, KRADFILE, KanjiVG) ----------

export const kanji = pgTable("kanji", {
  literal: text("literal").primaryKey(),
  strokeCount: smallint("stroke_count").notNull(),
  grade: smallint("grade"),
  jlpt: smallint("jlpt"),
  frequency: integer("frequency"),
  radical: smallint("radical"),
  onReadings: text("on_readings").array().notNull().default(sql`'{}'`),
  kunReadings: text("kun_readings").array().notNull().default(sql`'{}'`),
  nanori: text("nanori").array().notNull().default(sql`'{}'`),
  meaningsEn: text("meanings_en").array().notNull().default(sql`'{}'`),
  meaningsFr: text("meanings_fr").array().notNull().default(sql`'{}'`),
  /** Model that machine-translated meaningsFr (see kanjiTranslations); null when from KANJIDIC2. */
  meaningsFrModel: text("meanings_fr_model"),
  /** KanjiVG stroke-order SVG. */
  strokeSvg: text("stroke_svg"),
  /** KanjiVG component tree: { element, children[] }. */
  componentTree: jsonb("component_tree").$type<ComponentNode>(),
});

/**
 * Machine translations of kanji meanings, kept apart from `kanji` so they survive
 * re-imports of KANJIDIC2. `sourceHash` identifies the English meanings they come from.
 * Copied into kanji.meaningsFr (with meaningsFrModel) when KANJIDIC2 has no French.
 */
export const kanjiTranslations = pgTable(
  "kanji_translations",
  {
    literal: text("literal")
      .notNull()
      .references(() => kanji.literal, { onDelete: "cascade" }),
    lang: glossLang("lang").notNull(),
    sourceHash: text("source_hash").notNull(),
    meanings: text("meanings").array().notNull(),
    model: text("model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.literal, t.lang] })],
);

/** Flat KRADFILE decomposition, used for search-by-component. */
export const kanjiComponents = pgTable(
  "kanji_components",
  {
    kanji: text("kanji")
      .notNull()
      .references(() => kanji.literal, { onDelete: "cascade" }),
    component: text("component").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.kanji, t.component] }),
    index("kanji_components_component_idx").on(t.component),
  ],
);

// ---------- Example sentences (Tatoeba) ----------

export const sentences = pgTable("sentences", {
  /** Tatoeba id of the Japanese sentence. */
  id: integer("id").primaryKey(),
  ja: text("ja").notNull(),
  /** Furigana segments: [{ text, reading? }]. */
  furigana: jsonb("furigana"),
  en: text("en"),
  fr: text("fr"),
  /** Model that machine-translated `fr` (see sentenceTranslations); null when from Tatoeba. */
  frModel: text("fr_model"),
});

/**
 * Machine translations of example sentences, kept apart from `sentences` (which is rebuilt
 * on each import). `sourceHash` is computed in SQL from the Japanese and English text
 * (left(md5(ja || E'\n' || coalesce(en, '')), 16)): when Tatoeba changes either, the
 * translation is stale. Copied into sentences.fr (with frModel) when Tatoeba has no French.
 * No foreign key: sentences are truncated and reloaded on import.
 */
export const sentenceTranslations = pgTable(
  "sentence_translations",
  {
    sentenceId: integer("sentence_id").notNull(),
    lang: glossLang("lang").notNull(),
    sourceHash: text("source_hash").notNull(),
    text: text("text").notNull(),
    model: text("model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.sentenceId, t.lang] })],
);

export const entrySentences = pgTable(
  "entry_sentences",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    sentenceId: integer("sentence_id")
      .notNull()
      .references(() => sentences.id, { onDelete: "cascade" }),
    /** Marked as a good example in the Tatoeba B index. */
    verified: boolean("verified").notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.sentenceId] }),
    index("entry_sentences_sentence_idx").on(t.sentenceId),
  ],
);

/**
 * How a written word splits its reading between its kanji (JmdictFurigana): 手招く / てまねく is
 * 手 (て) and 招 (まね); 大人 / おとな is one group. `segments` is a list of
 * { text, reading? } pieces, a reading only where a group of kanji has one. `reading` is hiragana.
 */
export const wordFurigana = pgTable(
  "word_furigana",
  {
    kanji: text("kanji").notNull(),
    reading: text("reading").notNull(),
    segments: jsonb("segments").notNull(),
  },
  (t) => [primaryKey({ columns: [t.kanji, t.reading] })],
);

/**
 * How common a word is in one kind of text. `source` names the corpus (e.g. "newspapers",
 * BCCWJ); `rank` 1 is the most common; `usage` is the normalised share of that corpus.
 */
export const entryFrequencies = pgTable(
  "entry_frequencies",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    rank: integer("rank").notNull(),
    /** Normalised share of the corpus; null for lists that only rank words (Jiten). */
    usage: real("usage"),
  },
  (t) => [primaryKey({ columns: [t.entryId, t.source] })],
);

// ---------- Users (Better Auth core tables) ----------

/** The display preferences a reader keeps on the server (the apps keep them on the device too). */
export interface UserPreferences {
  themeMode?: "system" | "light" | "dark";
  palette?: string;
  wordFont?: string;
  exampleFont?: string;
  glossLang?: "en" | "fr";
}

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  preferredLang: glossLang("preferred_lang").notNull().default("en"),
  historyEnabled: boolean("history_enabled").notNull().default(true),
  preferences: jsonb("preferences").$type<UserPreferences>().notNull().default({}),
  /** "user" or "admin" (Better Auth's admin plugin). */
  role: text("role").notNull().default("user"),
  banned: boolean("banned").notNull().default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  impersonatedBy: text("impersonated_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- User data ----------

export const lists = pgTable(
  "lists",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("lists_user_idx").on(t.userId),
    // One default list per user, even when two requests create it at the same time.
    uniqueIndex("lists_default_uq").on(t.userId).where(sql`${t.isDefault}`),
  ],
);

export const listItems = pgTable(
  "list_items",
  {
    id: serial("id").primaryKey(),
    listId: integer("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    entryId: integer("entry_id").references(() => entries.id, { onDelete: "cascade" }),
    kanji: text("kanji").references(() => kanji.literal, { onDelete: "cascade" }),
    note: text("note"),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("list_items_entry_uq").on(t.listId, t.entryId),
    uniqueIndex("list_items_kanji_uq").on(t.listId, t.kanji),
    check("list_items_one_target", sql`(${t.entryId} IS NULL) <> (${t.kanji} IS NULL)`),
  ],
);

export const searchHistory = pgTable(
  "search_history",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    query: text("query").notNull(),
    lang: glossLang("lang"),
    clickedEntryId: integer("clicked_entry_id").references(() => entries.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("search_history_user_idx").on(t.userId, t.createdAt.desc())],
);

/**
 * An error a reader reported on a word, for the admin page. `kind` is what is wrong ("translation",
 * "reading", "example" or "other"); `status` is "open" until an administrator resolves or dismisses
 * it. The user is kept (set to null) when their account is deleted, the report stays.
 */
export const errorReports = pgTable(
  "error_reports",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    entryId: integer("entry_id").references(() => entries.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    message: text("message").notNull(),
    status: text("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("error_reports_status_idx").on(t.status, t.createdAt.desc())],
);

// ---------- Integrations (read-only) ----------

export const integrationAccounts = pgTable(
  "integration_accounts",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: provider("provider").notNull(),
    /** AES-GCM encrypted API token (iv:ciphertext:tag, base64). */
    tokenEncrypted: text("token_encrypted").notNull(),
    externalUsername: text("external_username"),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("integration_accounts_user_provider_uq").on(t.userId, t.provider)],
);

export const externalProgress = pgTable(
  "external_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: provider("provider").notNull(),
    kind: progressKind("kind").notNull(),
    /** Characters for vocab/kanji, grammar point slug for grammar. */
    key: text("key").notNull(),
    externalId: text("external_id"),
    level: smallint("level"),
    /** Provider-specific SRS stage name, e.g. "Guru", "Burned". */
    stage: text("stage"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.provider, t.kind, t.key] }),
    index("external_progress_key_idx").on(t.userId, t.key),
  ],
);
