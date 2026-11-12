/**
 * A learning service that is only read from (never written to). Each provider turns the
 * learner's progress into items that match dictionary words and kanji by their characters.
 */
export interface ProgressProvider {
  readonly provider: "wanikani" | "bunpro";
  /** Checks a user's token and returns the account name, or throws if it is not valid. */
  verifyToken(token: string): Promise<{ username: string }>;
  /** All items the learner has started. */
  fetchProgress(token: string): Promise<ProgressItem[]>;
}

export interface ProgressItem {
  kind: "vocab" | "kanji";
  /** The written form, e.g. 猫 or 食べる. */
  key: string;
  /** The service's own id for the item. */
  externalId: string;
  /** The service's level for the item, when it has one. */
  level: number | null;
  /** SRS stage name, e.g. "Guru" or "Burned". */
  stage: string;
}
