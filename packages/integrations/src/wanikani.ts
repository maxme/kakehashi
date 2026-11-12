import type { ProgressItem, ProgressProvider } from "./types";

// WaniKani API v2 (https://docs.api.wanikani.com/20170710/). Only GET requests are made.
const BASE = "https://api.wanikani.com/v2";
const REVISION = "20170710";
/** The API takes up to 1000 ids per request; smaller batches keep URLs short. */
const SUBJECT_BATCH = 500;

/** Names of WaniKani's SRS stages (numbers 1 to 9; 0 is a lesson not yet started). */
const STAGE_NAMES: Record<number, string> = {
  1: "Apprentice 1",
  2: "Apprentice 2",
  3: "Apprentice 3",
  4: "Apprentice 4",
  5: "Guru 1",
  6: "Guru 2",
  7: "Master",
  8: "Enlightened",
  9: "Burned",
};

export class WaniKaniError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "WaniKaniError";
  }
}

interface Page<T> {
  data: T[];
  pages?: { next_url: string | null };
}

interface Assignment {
  id: number;
  data: { subject_id: number; subject_type: string; srs_stage: number };
}

interface Subject {
  id: number;
  object: string;
  data: { characters: string | null; level: number };
}

export interface WaniKaniOptions {
  /** Replaces the global fetch, for tests. */
  fetch?: typeof fetch;
}

export function createWaniKaniProvider(options: WaniKaniOptions = {}): ProgressProvider {
  const fetchImpl = options.fetch ?? fetch;

  async function get<T>(url: string, token: string): Promise<T> {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, "Wanikani-Revision": REVISION },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 401) {
      throw new WaniKaniError("WaniKani rejected the token", 401);
    }
    if (!response.ok) {
      throw new WaniKaniError(`WaniKani answered ${response.status}`, response.status);
    }
    return (await response.json()) as T;
  }

  /** Follows pages.next_url until the collection is complete. */
  async function getAll<T>(path: string, token: string): Promise<T[]> {
    const items: T[] = [];
    let url: string | null = `${BASE}${path}`;
    while (url) {
      const page: Page<T> = await get<Page<T>>(url, token);
      items.push(...page.data);
      url = page.pages?.next_url ?? null;
    }
    return items;
  }

  return {
    provider: "wanikani",

    async verifyToken(token) {
      const user = await get<{ data: { username: string } }>(`${BASE}/user`, token);
      return { username: user.data.username };
    },

    async fetchProgress(token) {
      const assignments = await getAll<Assignment>(
        "/assignments?started=true&subject_types=kanji,vocabulary,kana_vocabulary",
        token,
      );
      const subjectIds = [...new Set(assignments.map((a) => a.data.subject_id))];
      const subjects = new Map<number, Subject>();
      for (let i = 0; i < subjectIds.length; i += SUBJECT_BATCH) {
        const batch = subjectIds.slice(i, i + SUBJECT_BATCH);
        for (const subject of await getAll<Subject>(`/subjects?ids=${batch.join(",")}`, token)) {
          subjects.set(subject.id, subject);
        }
      }

      const items: ProgressItem[] = [];
      for (const assignment of assignments) {
        const subject = subjects.get(assignment.data.subject_id);
        const stage = STAGE_NAMES[assignment.data.srs_stage];
        // Items without characters (image-only radicals) and stages 0 are not progress.
        if (!subject?.data.characters || !stage) continue;
        items.push({
          kind: subject.object === "kanji" ? "kanji" : "vocab",
          key: subject.data.characters,
          externalId: String(subject.id),
          level: subject.data.level,
          stage,
        });
      }
      return items;
    },
  };
}
