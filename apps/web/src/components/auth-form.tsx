"use client";

import type { Lang } from "@kakehashi/core";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { syncLocalHistory } from "@/lib/local-history";

const field =
  "mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base outline-none focus:border-accent";

/** Sign in or create an account with email and password. */
export function AuthForm({ lang }: { lang: Lang }) {
  const t = messages(lang);
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError(null);
    const result =
      mode === "signup"
        ? await authClient.signUp.email({ name: String(form.get("name") ?? ""), email, password })
        : await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? t.auth.genericError);
      setBusy(false);
      return;
    }
    // Searches made before signing in join the account.
    await syncLocalHistory().catch(() => undefined);
    router.push("/lists");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="mb-6 flex gap-2 rounded-full border border-line p-1 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`flex-1 rounded-full px-3 py-1.5 ${
              mode === m ? "bg-accent text-paper" : "text-muted hover:text-ink"
            }`}
          >
            {m === "signin" ? t.auth.signIn : t.auth.createAccount}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "signup" && (
          <label className="block text-sm font-medium">
            {t.account.name}
            <input name="name" required autoComplete="name" className={field} />
          </label>
        )}
        <label className="block text-sm font-medium">
          {t.account.email}
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        <label className="block text-sm font-medium">
          {t.account.password}
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className={field}
          />
          {mode === "signup" && (
            <span className="mt-1 block text-xs font-normal text-muted">{t.auth.atLeast8}</span>
          )}
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-accent px-4 py-2 font-medium text-paper disabled:opacity-60"
        >
          {mode === "signup" ? t.auth.createAccount : t.auth.signIn}
        </button>
      </form>
    </div>
  );
}
