"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

const KINDS = ["translation", "reading", "example", "other"] as const;
type Kind = (typeof KINDS)[number];
type Status = "idle" | "sending" | "sent" | "failed";

/** Lets a signed-in reader tell the administrators what is wrong with a word. */
export function ReportError({ entryId, lang }: { entryId: number; lang: Lang }) {
  const m = messages(lang).word.report;
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("translation");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("sending");
    try {
      await trpc.reports.create.mutate({ entryId, kind, message });
      setStatus("sent");
      setMessage("");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className="mt-8 text-sm">
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setStatus("idle");
          }}
          className="relative text-muted underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-accent hover:underline"
        >
          {m.button}
        </button>
      )}
      {open && !session && (
        <p className="text-muted">
          <Link href="/login" className="text-accent hover:underline">
            {m.signIn}
          </Link>
        </p>
      )}
      {open && session && (
        <form
          onSubmit={send}
          className="max-w-md space-y-3 rounded-2xl border border-line bg-surface p-4"
        >
          <p className="font-medium">{m.title}</p>
          <label className="block">
            <span className="text-muted">{m.kind}</span>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as Kind)}
              className="mt-1 w-full rounded-lg border border-field bg-paper px-2 py-1.5"
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {m.kinds[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-muted">{m.message}</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              minLength={3}
              maxLength={1000}
              rows={3}
              placeholder={m.messagePlaceholder}
              className="mt-1 w-full rounded-lg border border-field bg-paper px-2 py-1.5"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-full bg-accent px-4 py-1.5 font-medium text-paper disabled:opacity-60"
            >
              {status === "sending" ? m.sending : m.send}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted hover:text-ink"
            >
              ×
            </button>
          </div>
          {status === "sent" && <p className="text-accent">{m.sent}</p>}
          {status === "failed" && <p className="text-danger">{m.failed}</p>}
        </form>
      )}
    </div>
  );
}
