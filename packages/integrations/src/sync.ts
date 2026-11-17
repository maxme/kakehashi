import { type Db, markSynced, replaceProgress } from "@kakehashi/db";
import { decryptToken } from "./token-crypto";
import type { ProgressProvider } from "./types";
import { createWaniKaniProvider } from "./wanikani";

/** The services that can be synced, by name. Bunpro is not connected yet. */
export const providers: Partial<Record<"wanikani" | "bunpro", ProgressProvider>> = {
  wanikani: createWaniKaniProvider(),
};

export interface StoredAccount {
  id: number;
  userId: string;
  provider: "wanikani" | "bunpro";
  tokenEncrypted: string;
}

/**
 * Fetches a user's progress from their service and replaces what was stored for it. The time of
 * the attempt is recorded even when it fails, so a broken token is not retried every few minutes.
 */
export async function syncAccount(
  db: Db,
  account: StoredAccount,
  integrationKey: string,
  provider: ProgressProvider | undefined = providers[account.provider],
): Promise<number> {
  if (!provider) throw new Error(`no provider for ${account.provider}`);
  try {
    const token = decryptToken(account.tokenEncrypted, integrationKey);
    const items = await provider.fetchProgress(token);
    await replaceProgress(
      db,
      account.userId,
      account.provider,
      items.map((i) => ({
        kind: i.kind,
        key: i.key,
        externalId: i.externalId,
        level: i.level,
        stage: i.stage,
      })),
    );
    await markSynced(db, account.id, null);
    return items.length;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await markSynced(db, account.id, message);
    throw error;
  }
}
