import { createDb } from "@kakehashi/db";
import { createAuth } from "./index";

/** Same as emailAndPassword.minPasswordLength in index.ts. */
const MIN_PASSWORD_LENGTH = 8;
const ROLES = ["user", "admin"];

const USAGE = `Usage:
  pnpm account set-password <email>          new password from a hidden prompt, or from stdin when piped
  pnpm account set-role <email> <user|admin>`;

/** Reads a line without echoing it when stdin is a terminal; otherwise reads all of stdin. */
async function readSecret(prompt: string): Promise<string> {
  if (!process.stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks)
      .toString("utf8")
      .replace(/\r?\n$/, "");
  }
  return new Promise((resolve) => {
    const { stdin } = process;
    process.stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    let value = "";
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") process.exit(130); // Ctrl+C
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

async function main(): Promise<void> {
  const [command, email, arg] = process.argv.slice(2);
  if (!command || !email) throw new Error(USAGE);

  const db = createDb();
  try {
    const auth = createAuth(db);
    const ctx = await auth.$context;
    const user = await ctx.internalAdapter.findUserByEmail(email);
    if (!user) throw new Error(`No account for ${email}.`);

    if (command === "set-password") {
      const password = await readSecret(`New password for ${user.user.email}: `);
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      const hash = await ctx.password.hash(password);
      if (await ctx.internalAdapter.findCredentialAccount(user.user.id)) {
        await ctx.internalAdapter.updatePassword(user.user.id, hash);
      } else {
        await ctx.internalAdapter.createAccount({
          userId: user.user.id,
          providerId: "credential",
          accountId: user.user.id,
          password: hash,
        });
      }
      // Sign the account out everywhere so the old sessions cannot outlive the reset.
      const sessions = await ctx.internalAdapter.listSessions(user.user.id);
      if (sessions.length > 0) {
        await ctx.internalAdapter.deleteSessions(sessions.map((s) => s.token));
      }
      console.log(
        `Password updated for ${user.user.email}; ${sessions.length} session(s) signed out.`,
      );
    } else if (command === "set-role") {
      if (!arg || !ROLES.includes(arg)) throw new Error(USAGE);
      await ctx.internalAdapter.updateUser(user.user.id, { role: arg });
      console.log(`${user.user.email} is now ${arg}.`);
    } else {
      throw new Error(USAGE);
    }
  } finally {
    await db.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
