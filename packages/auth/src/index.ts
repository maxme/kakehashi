import { type Db, schema } from "@kakehashi/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

/** Accounts that are administrators from the start; others become admins through the admin page. */
export const DEFAULT_ADMIN_EMAILS = ["admin-one@example.org", "admin-two@example.org"];

/**
 * Accounts with email and password, and the admin role. Sessions are signed with
 * BETTER_AUTH_SECRET, which must be set in production (Better Auth refuses to start without it there).
 */
export function createAuth(db: Db) {
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              role: DEFAULT_ADMIN_EMAILS.includes(user.email.toLowerCase()) ? "admin" : "user",
            },
          }),
        },
      },
    },
    plugins: [admin({ defaultRole: "user", adminRoles: ["admin"] })],
  });
}

export type Auth = ReturnType<typeof createAuth>;
