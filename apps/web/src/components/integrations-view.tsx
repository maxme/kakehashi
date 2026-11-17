"use client";

import type { Lang } from "@kakehashi/core";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type Status =
  | { connected: false }
  | {
      connected: true;
      username: string | null;
      lastSyncedAt: string | null;
      lastError: string | null;
      items: number;
    };

/** Connects a WaniKani account (read only) and shows what was synced from it. */
export function IntegrationsView({ lang }: { lang: Lang }) {
  const m = messages(lang).integrations;
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [status, setStatus] = useState<Status | null>(null);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(() => trpc.integrations.status.query().then(setStatus), []);

  useEffect(() => {
    if (signedIn) load().catch(() => setMessage(m.couldNotLoad));
  }, [signedIn, load, m.couldNotLoad]);

  if (isPending) return <p className="text-muted">{messages(lang).account.loading}</p>;
  if (!signedIn) return <SignInPrompt message={m.signIn} lang={lang} />;

  async function run(action: () => Promise<unknown>, done?: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await load();
      if (done) setMessage(done);
    } catch (error) {
      const code = (error as { data?: { code?: string } }).data?.code;
      setMessage(
        code === "BAD_REQUEST"
          ? m.rejected
          : code === "TOO_MANY_REQUESTS"
            ? m.tooSoon
            : m.couldNotLoad,
      );
    } finally {
      setBusy(false);
    }
  }

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      await trpc.integrations.connect.mutate({ token });
      setToken("");
    }, m.connected);
  }

  if (!status) return <p className="text-muted">{messages(lang).account.loading}</p>;

  if (!status.connected) {
    return (
      <form onSubmit={connect} className="space-y-4">
        <p className="text-muted">{m.intro}</p>
        <label className="block space-y-1">
          <span className="text-sm font-medium">{m.tokenLabel}</span>
          <input
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={busy || token.trim().length < 10}
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {m.connect}
        </button>
        {message && <p className="text-sm text-muted">{message}</p>}
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        {m.connectedAs} <strong>{status.username}</strong>
      </p>
      <p className="text-sm text-muted">
        {m.items(status.items)}
        {status.lastSyncedAt &&
          ` · ${m.lastSync} ${new Date(status.lastSyncedAt).toLocaleString(lang)}`}
      </p>
      {status.lastError && <p className="text-sm text-red-600">{m.lastError(status.lastError)}</p>}
      <div className="flex gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => trpc.integrations.syncNow.mutate(), m.synced)}
          className="rounded-full border border-line px-4 py-2 text-sm hover:border-accent disabled:opacity-50"
        >
          {m.syncNow}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => trpc.integrations.disconnect.mutate(), m.disconnected)}
          className="rounded-full border border-line px-4 py-2 text-sm hover:border-red-500 disabled:opacity-50"
        >
          {m.disconnect}
        </button>
      </div>
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
