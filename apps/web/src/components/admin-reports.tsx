"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type Status = "open" | "resolved" | "dismissed" | "all";
const TABS: Status[] = ["open", "resolved", "dismissed", "all"];

type Report = Awaited<ReturnType<typeof trpc.reports.list.query>>[number];

/** Error reports from readers, with their word and reporter, for an administrator to handle. */
export function AdminReports({ lang }: { lang: Lang }) {
  const m = messages(lang).admin.reports;
  const [status, setStatus] = useState<Status>("open");
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async (next: Status) => {
    setReports(null);
    setReports(await trpc.reports.list.query({ status: next }));
  }, []);

  useEffect(() => {
    load(status);
  }, [load, status]);

  const update = async (id: number, next: "open" | "resolved" | "dismissed") => {
    setBusy(id);
    try {
      await trpc.reports.setStatus.mutate({ id, status: next });
      await load(status);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="error-reports" className="space-y-4">
      <div>
        <h2 id="error-reports" className="text-xl font-semibold">
          {m.title}
        </h2>
        <p className="mt-1 text-muted">{m.intro}</p>
      </div>
      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={status === tab}
            onClick={() => setStatus(tab)}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              status === tab
                ? "border-accent bg-accent-soft text-ink"
                : "border-line text-muted hover:text-ink"
            }`}
          >
            {m.tabs[tab]}
          </button>
        ))}
      </div>

      {reports === null && <p className="text-muted">…</p>}
      {reports?.length === 0 && <p className="text-muted">{m.empty}</p>}
      {reports && reports.length > 0 && (
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-4 text-sm">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {r.word ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(r.word.kanji ?? r.word.reading)}&id=${r.word.entryId}`}
                    className="text-lg font-semibold text-accent hover:underline"
                  >
                    <span lang="ja">{r.word.kanji ?? r.word.reading}</span>
                  </Link>
                ) : (
                  <span className="text-muted">{m.noWord}</span>
                )}
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs">
                  {m.kinds[r.kind as keyof typeof m.kinds] ?? r.kind}
                </span>
                <span className="text-muted">
                  {m.reporter}:{" "}
                  {r.reporter ? `${r.reporter.name} <${r.reporter.email}>` : m.anonymous}
                </span>
                <time className="text-muted" dateTime={String(r.createdAt)}>
                  {new Date(r.createdAt).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB")}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-line">{r.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.status !== "resolved" && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => update(r.id, "resolved")}
                    className="rounded-full bg-accent px-3 py-1 text-paper disabled:opacity-60"
                  >
                    {m.resolve}
                  </button>
                )}
                {r.status === "open" && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => update(r.id, "dismissed")}
                    className="rounded-full border border-line px-3 py-1 text-muted hover:text-ink"
                  >
                    {m.dismiss}
                  </button>
                )}
                {r.status !== "open" && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => update(r.id, "open")}
                    className="rounded-full border border-line px-3 py-1 text-muted hover:text-ink"
                  >
                    {m.reopen}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
