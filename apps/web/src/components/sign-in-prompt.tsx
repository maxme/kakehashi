import Link from "next/link";

export function SignInPrompt({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
      <p>{message}</p>
      <Link href="/login" className="mt-4 inline-block font-medium text-accent hover:underline">
        Sign in or create an account
      </Link>
    </div>
  );
}
