import { describe, expect, it } from "vitest";
import { createWaniKaniProvider, WaniKaniError } from "./wanikani";

// Responses shaped like WaniKani API v2 (2017-07-10), served from memory: no network.
const assignmentsPage1 = {
  data: [
    { id: 1, data: { subject_id: 440, subject_type: "kanji", srs_stage: 5 } },
    { id: 2, data: { subject_id: 2467, subject_type: "vocabulary", srs_stage: 9 } },
  ],
  pages: { next_url: "https://api.wanikani.com/v2/assignments?page_after_id=2" },
};
const assignmentsPage2 = {
  data: [
    // An image-only radical has no characters: it is not counted as progress.
    { id: 3, data: { subject_id: 9001, subject_type: "radical", srs_stage: 2 } },
    { id: 4, data: { subject_id: 6001, subject_type: "kana_vocabulary", srs_stage: 1 } },
  ],
  pages: { next_url: null },
};
const subjects = {
  data: [
    { id: 440, object: "kanji", data: { characters: "猫", level: 4 } },
    { id: 2467, object: "vocabulary", data: { characters: "食べる", level: 3 } },
    { id: 9001, object: "radical", data: { characters: null, level: 1 } },
    { id: 6001, object: "kana_vocabulary", data: { characters: "はい", level: 2 } },
  ],
  pages: { next_url: null },
};

function fakeWaniKani(calls: { url: string; init?: RequestInit }[], status = 200) {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    if (status !== 200) return new Response("{}", { status });
    let body: unknown;
    if (url.endsWith("/v2/user")) body = { data: { username: "learner" } };
    else if (url.includes("page_after_id=2")) body = assignmentsPage2;
    else if (url.includes("/assignments")) body = assignmentsPage1;
    else if (url.includes("/subjects?ids=")) body = subjects;
    else return new Response("{}", { status: 404 });
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
}

describe("WaniKani connector", () => {
  it("checks a token and returns the account name", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const provider = createWaniKaniProvider({ fetch: fakeWaniKani(calls) });
    expect(await provider.verifyToken("secret-token")).toEqual({ username: "learner" });
    const headers = calls[0]?.init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer secret-token");
  });

  it("turns started assignments into kanji and vocabulary progress", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const provider = createWaniKaniProvider({ fetch: fakeWaniKani(calls) });
    const items = await provider.fetchProgress("secret-token");
    expect(items).toEqual([
      { kind: "kanji", key: "猫", externalId: "440", level: 4, stage: "Guru 1" },
      { kind: "vocab", key: "食べる", externalId: "2467", level: 3, stage: "Burned" },
      { kind: "vocab", key: "はい", externalId: "6001", level: 2, stage: "Apprentice 1" },
    ]);
  });

  it("follows every page and reads subjects in batches", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const provider = createWaniKaniProvider({ fetch: fakeWaniKani(calls) });
    await provider.fetchProgress("secret-token");
    const urls = calls.map((c) => c.url);
    expect(urls.filter((u) => u.includes("/assignments")).length).toBe(2);
    expect(urls.some((u) => u.includes("/subjects?ids=440,2467,9001,6001"))).toBe(true);
  });

  it("only ever sends GET requests", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const provider = createWaniKaniProvider({ fetch: fakeWaniKani(calls) });
    await provider.verifyToken("secret-token");
    await provider.fetchProgress("secret-token");
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((c) => (c.init?.method ?? "GET") === "GET")).toBe(true);
  });

  it("reports a rejected token", async () => {
    const provider = createWaniKaniProvider({ fetch: fakeWaniKani([], 401) });
    await expect(provider.verifyToken("wrong")).rejects.toMatchObject({
      name: "WaniKaniError",
      status: 401,
    });
    await expect(provider.verifyToken("wrong")).rejects.toBeInstanceOf(WaniKaniError);
  });
});
