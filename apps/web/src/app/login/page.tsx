import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-3xl font-bold">Your account</h1>
      <p className="text-muted">
        Keep lists of words and your search history. Searches you made before signing in are added
        to your account.
      </p>
      <AuthForm />
    </div>
  );
}
