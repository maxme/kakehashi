import { appRouter } from "@kakehashi/api";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// HTTP API for the web pages (saved lists, history) and other clients.
const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async () => {
      const session = await auth.api.getSession({ headers: req.headers });
      return {
        db,
        userId: session?.user.id ?? null,
        integrationKey: process.env.INTEGRATION_KEY ?? null,
      };
    },
  });

export { handler as GET, handler as POST };
