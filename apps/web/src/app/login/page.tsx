import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}

async function Login() {
  const lang = await getLang();
  const t = messages(lang);
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-3xl font-bold">{t.account.loginTitle}</h1>
      <p className="text-muted">{t.auth.keepListsIntro}</p>
      <AuthForm lang={lang} />
    </div>
  );
}
