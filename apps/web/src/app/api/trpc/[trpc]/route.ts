import { appRouter } from "@kakehashi/api";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { db } from "@/lib/db";

// HTTP API for the mobile app and other clients.
const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => ({ db }),
  });

export { handler as GET, handler as POST };
