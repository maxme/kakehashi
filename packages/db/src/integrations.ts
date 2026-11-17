import { and, eq, isNull, lt, or } from "drizzle-orm";
import type { Db } from "./index";
import { externalProgress, integrationAccounts } from "./schema";

export type Provider = "wanikani" | "bunpro";

export interface ProgressRow {
  kind: "vocab" | "kanji" | "grammar";
  key: string;
  externalId: string | null;
  level: number | null;
  stage: string | null;
}

/** The account a user connected to a learning service, if any. */
export async function connectedAccount(db: Db, userId: string, provider: Provider) {
  const [row] = await db
    .select()
    .from(integrationAccounts)
    .where(and(eq(integrationAccounts.userId, userId), eq(integrationAccounts.provider, provider)));
  return row ?? null;
}

/** Stores (or replaces) the encrypted token of a user's account for a service. */
export async function saveAccount(
  db: Db,
  userId: string,
  provider: Provider,
  tokenEncrypted: string,
  externalUsername: string,
) {
  await db
    .insert(integrationAccounts)
    .values({ userId, provider, tokenEncrypted, externalUsername })
    .onConflictDoUpdate({
      target: [integrationAccounts.userId, integrationAccounts.provider],
      set: { tokenEncrypted, externalUsername, lastError: null },
    });
}

/** Removes the account and everything synced from it. */
export async function deleteAccount(db: Db, userId: string, provider: Provider) {
  await db.transaction(async (tx) => {
    await tx
      .delete(externalProgress)
      .where(and(eq(externalProgress.userId, userId), eq(externalProgress.provider, provider)));
    await tx
      .delete(integrationAccounts)
      .where(
        and(eq(integrationAccounts.userId, userId), eq(integrationAccounts.provider, provider)),
      );
  });
}

/** Replaces everything synced for a user and service with `items` (one row per kind and key). */
export async function replaceProgress(
  db: Db,
  userId: string,
  provider: Provider,
  items: ProgressRow[],
) {
  const unique = [...new Map(items.map((i) => [`${i.kind}|${i.key}`, i])).values()];
  await db.transaction(async (tx) => {
    await tx
      .delete(externalProgress)
      .where(and(eq(externalProgress.userId, userId), eq(externalProgress.provider, provider)));
    for (let i = 0; i < unique.length; i += 1000) {
      const batch = unique.slice(i, i + 1000);
      if (batch.length === 0) continue;
      await tx.insert(externalProgress).values(batch.map((r) => ({ userId, provider, ...r })));
    }
  });
}

/** Records the outcome of a sync: the time, or the error that stopped it. */
export async function markSynced(db: Db, accountId: number, error: string | null) {
  await db
    .update(integrationAccounts)
    .set({ lastSyncedAt: new Date(), lastError: error })
    .where(eq(integrationAccounts.id, accountId));
}

/** Accounts never synced, or last synced before `before`. */
export async function accountsDueBefore(db: Db, before: Date) {
  return db
    .select()
    .from(integrationAccounts)
    .where(
      or(isNull(integrationAccounts.lastSyncedAt), lt(integrationAccounts.lastSyncedAt, before)),
    );
}

/** How many items a user has synced from a service. */
export async function progressCount(db: Db, userId: string, provider: Provider): Promise<number> {
  const rows = await db
    .select({ key: externalProgress.key })
    .from(externalProgress)
    .where(and(eq(externalProgress.userId, userId), eq(externalProgress.provider, provider)));
  return rows.length;
}
