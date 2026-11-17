import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  connectedAccount,
  createDb,
  type Db,
  deleteAccount,
  progressCount,
  saveAccount,
  schema,
} from "@kakehashi/db";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { syncAccount } from "./sync";
import { encryptToken } from "./token-crypto";
import type { ProgressProvider } from "./types";

// A scratch database, like the importer's tests (test files run in parallel, so one file).
const ADMIN_URL =
  process.env.DATABASE_URL ?? "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";
const TEST_DB = "kakehashi_sync_test";
const MIGRATIONS = fileURLToPath(new URL("../../db/drizzle", import.meta.url));
const KEY = randomBytes(32).toString("base64");

let db: Db;
let admin: ReturnType<typeof postgres>;

/** The stored account, which the test has just saved. */
async function accountOf(db: Db) {
  const account = await connectedAccount(db, "u1", "wanikani");
  if (!account) throw new Error("the test account is missing");
  return account;
}

const fakeProvider: ProgressProvider = {
  provider: "wanikani",
  verifyToken: async () => ({ username: "tester" }),
  fetchProgress: async () => [
    { kind: "vocab", key: "猫", externalId: "1", level: 3, stage: "Guru" },
    { kind: "kanji", key: "猫", externalId: "2", level: 3, stage: "Guru" },
  ],
};

beforeAll(async () => {
  admin = postgres(ADMIN_URL, { max: 1 });
  await admin.unsafe(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await admin.unsafe(`CREATE DATABASE ${TEST_DB}`);
  const url = new URL(ADMIN_URL);
  url.pathname = `/${TEST_DB}`;
  db = createDb(url.toString());
  await migrate(db, { migrationsFolder: MIGRATIONS });
  await db.insert(schema.users).values({ id: "u1", name: "Test", email: "t@example.org" });
});

afterAll(async () => {
  await db?.$client.end();
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await admin?.end();
});

describe("WaniKani sync", () => {
  it("stores the token encrypted, syncs its progress and removes it on disconnect", async () => {
    await saveAccount(db, "u1", "wanikani", encryptToken("wk-test-token-123", KEY), "tester");
    const account = await accountOf(db);
    expect(account.tokenEncrypted).not.toContain("wk-test-token-123");

    const count = await syncAccount(db, { ...account, provider: "wanikani" }, KEY, fakeProvider);
    expect(count).toBe(2);
    expect(await progressCount(db, "u1", "wanikani")).toBe(2);
    expect((await connectedAccount(db, "u1", "wanikani"))?.lastSyncedAt).toBeInstanceOf(Date);

    await deleteAccount(db, "u1", "wanikani");
    expect(await connectedAccount(db, "u1", "wanikani")).toBeNull();
    expect(await progressCount(db, "u1", "wanikani")).toBe(0);
  });

  it("records the error when the service rejects the sync", async () => {
    await saveAccount(db, "u1", "wanikani", encryptToken("wk-test-token-123", KEY), "tester");
    const account = await accountOf(db);
    const failing: ProgressProvider = {
      ...fakeProvider,
      fetchProgress: async () => {
        throw new Error("WaniKani 401");
      },
    };
    await expect(
      syncAccount(db, { ...account, provider: "wanikani" }, KEY, failing),
    ).rejects.toThrow("WaniKani 401");
    expect((await connectedAccount(db, "u1", "wanikani"))?.lastError).toBe("WaniKani 401");
    await deleteAccount(db, "u1", "wanikani");
  });
});
