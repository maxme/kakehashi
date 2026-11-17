/**
 * Keeps the progress of connected accounts up to date: every 10 minutes it syncs the accounts
 * not synced for the last 6 hours. Run it next to the web app with the same DATABASE_URL and
 * INTEGRATION_KEY (see docker/server.compose.yml).
 */
import { accountsDueBefore, createDb } from "@kakehashi/db";
import { type StoredAccount, syncAccount } from "./sync";

const CHECK_EVERY_MS = 10 * 60 * 1000;
const SYNC_EVERY_MS = 6 * 60 * 60 * 1000;

const db = createDb();
const integrationKey = process.env.INTEGRATION_KEY;

async function tick(): Promise<void> {
  if (!integrationKey) {
    console.error("sync: INTEGRATION_KEY is not set, nothing to do");
    return;
  }
  const due = await accountsDueBefore(db, new Date(Date.now() - SYNC_EVERY_MS));
  for (const row of due) {
    try {
      const count = await syncAccount(db, row as StoredAccount, integrationKey);
      console.log(`sync: ${row.provider} ${count} items for user ${row.userId}`);
    } catch (error) {
      console.error(`sync: ${row.provider} failed for user ${row.userId}:`, error);
    }
  }
}

async function main(): Promise<void> {
  for (;;) {
    await tick().catch((error) => console.error("sync: check failed", error));
    await new Promise((resolve) => setTimeout(resolve, CHECK_EVERY_MS));
  }
}

void main();
