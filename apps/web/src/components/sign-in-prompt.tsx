import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { messages } from "@/lib/i18n";

export function SignInPrompt({ message, lang }: { message: string; lang: Lang }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
      <p>{message}</p>
      <Link href="/login" className="mt-4 inline-block font-medium text-accent hover:underline">
        {messages(lang).auth.signInOrCreate}
      </Link>
    </div>
  );
}
