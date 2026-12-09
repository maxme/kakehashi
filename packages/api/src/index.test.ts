import { createDb, type Db, schema } from "@kakehashi/db";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { appRouter, createCaller } from "./index";

// Runs against a scratch database (kakehashi_api_test) on the local Postgres, like the importer tests.
const ADMIN_URL =
  process.env.DATABASE_URL ?? "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";
const TEST_DB = "kakehashi_api_test";
const MIGRATIONS = new URL("../../db/drizzle", import.meta.url).pathname;

let db: Db;
let close: () => Promise<void>;
const ENTRY = 1467640; // 猫

beforeAll(async () => {
  const admin = postgres(ADMIN_URL, { max: 1, onnotice: () => {} });
  await admin.unsafe(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await admin.unsafe(`CREATE DATABASE ${TEST_DB}`);
  await admin.end();

  const url = new URL(ADMIN_URL);
  url.pathname = `/${TEST_DB}`;
  db = createDb(url.toString());
  await migrate(db, { migrationsFolder: MIGRATIONS });
  close = async () => {
    await db.$client.end();
  };

  await db.insert(schema.users).values([
    { id: "alice", name: "Alice", email: "alice@example.test" },
    { id: "bob", name: "Bob", email: "bob@example.test" },
  ]);
  await db.insert(schema.entries).values({ id: ENTRY, rank: 1 });
  await db.insert(schema.entryKanji).values({ entryId: ENTRY, position: 0, text: "猫" });
  await db.insert(schema.entryReadings).values({
    entryId: ENTRY,
    position: 0,
    text: "ねこ",
    hiragana: "ねこ",
    romaji: "neko",
    loose: "neko",
  });
});

afterAll(async () => {
  await close?.();
});

const as = (userId: string | null) => createCaller({ db, userId, integrationKey: null });

describe("error reports", () => {
  beforeAll(async () => {
    await db.insert(schema.users).values({
      id: "carol",
      name: "Carol",
      email: "carol@example.test",
      role: "admin",
    });
  });

  it("lets a signed-in reader report a word, and refuses anonymous ones", async () => {
    await expect(
      as(null).reports.create({ entryId: ENTRY, kind: "reading", message: "wrong reading" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const id = await as("alice").reports.create({
      entryId: ENTRY,
      kind: "reading",
      message: "should be byō",
    });
    expect(id).toBeGreaterThan(0);
  });

  it("keeps the reports from non-administrators", async () => {
    await expect(as("alice").reports.list({ status: "open" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(as("bob").reports.setStatus({ id: 1, status: "resolved" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("lists reports for an administrator, with their word and reporter, and sets their status", async () => {
    const open = await as("carol").reports.list({ status: "open" });
    expect(open.length).toBeGreaterThan(0);
    const report = open.find((r) => r.message === "should be byō");
    expect(report?.word).toMatchObject({ entryId: ENTRY, kanji: "猫", reading: "ねこ" });
    expect(report?.reporter?.email).toBe("alice@example.test");

    await as("carol").reports.setStatus({ id: report?.id ?? 0, status: "resolved" });
    const resolved = await as("carol").reports.list({ status: "resolved" });
    expect(resolved.some((r) => r.id === report?.id)).toBe(true);
    const stillOpen = await as("carol").reports.list({ status: "open" });
    expect(stillOpen.some((r) => r.id === report?.id)).toBe(false);
  });
});

describe("lists and history", () => {
  it("refuses anonymous requests to the account routes", async () => {
    await expect(as(null).lists.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(as(null).history.list({ limit: 5 })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("creates the default list once, even for concurrent first requests", async () => {
    const [a, b] = await Promise.all([as("alice").lists.list(), as("alice").lists.list()]);
    expect(a.filter((l) => l.isDefault)).toHaveLength(1);
    expect(b.filter((l) => l.isDefault)).toHaveLength(1);
  });

  it("adds, lists and removes words in a list", async () => {
    const alice = as("alice");
    await alice.lists.create({ name: "Animals" });
    const animals = (await alice.lists.list()).find((l) => l.name === "Animals");
    expect(animals).toBeDefined();
    const listId = animals?.id ?? 0;

    await alice.lists.add({ listId, entryId: ENTRY });
    await alice.lists.add({ listId, entryId: ENTRY }); // adding twice is harmless
    expect(await alice.lists.entries({ id: listId })).toEqual([
      {
        entryId: ENTRY,
        kanji: "猫",
        reading: "ねこ",
        furigana: null,
        rank: 1,
        frequency: null,
        jlpt: null,
        gloss: null,
      },
    ]);
    expect(await alice.lists.containing({ entryId: ENTRY })).toEqual([listId]);

    await alice.lists.remove({ listId, entryId: ENTRY });
    expect(await alice.lists.entries({ id: listId })).toEqual([]);
  });

  it("keeps each user's lists to themselves", async () => {
    const alice = await as("alice").lists.list();
    const listId = alice.find((l) => l.isDefault)?.id ?? 0;
    await expect(as("bob").lists.entries({ id: listId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(as("bob").lists.add({ listId, entryId: ENTRY })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("does not delete the default list", async () => {
    const alice = as("alice");
    const defaultList = (await alice.lists.list()).find((l) => l.isDefault);
    await alice.lists.delete({ id: defaultList?.id ?? 0 });
    expect((await alice.lists.list()).some((l) => l.isDefault)).toBe(true);
  });

  it("records searches, syncs earlier ones and clears them", async () => {
    const bob = as("bob");
    await bob.history.record({ query: "neko", lang: "en" });
    await bob.history.sync({
      items: [{ query: "taberu", lang: "fr", createdAt: new Date("2026-11-01T10:00:00Z") }],
    });
    const rows = await bob.history.list({ limit: 10 });
    expect(rows.map((r) => r.query).sort()).toEqual(["neko", "taberu"]);

    await bob.history.clear();
    expect(await bob.history.list({ limit: 10 })).toEqual([]);
  });
});

describe("preferences", () => {
  it("refuses anonymous requests", async () => {
    await expect(as(null).preferences.get()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("starts empty, then keeps each saved preference and the others", async () => {
    const carol = as("bob");
    expect(await carol.preferences.get()).toEqual({});

    await carol.preferences.set({ themeMode: "dark", glossLang: "fr" });
    await carol.preferences.set({ palette: "sakura" });
    expect(await carol.preferences.get()).toEqual({
      themeMode: "dark",
      glossLang: "fr",
      palette: "sakura",
    });
  });

  it("refuses values the apps do not use", async () => {
    await expect(
      // @ts-expect-error testing a value outside the enum
      as("alice").preferences.set({ themeMode: "sepia" }),
    ).rejects.toThrow();
  });
});

it("exposes the account routers on the app router", () => {
  expect(Object.keys(appRouter._def.procedures)).toEqual(
    expect.arrayContaining(["lists.list", "history.record", "preferences.set"]),
  );
});
