import type { AppRouter } from "@kakehashi/api";
import { createTRPCClient, httpBatchLink } from "@trpc/client";

/** tRPC client for client components; the session cookie is sent with each request. */
export const trpc = createTRPCClient<AppRouter>({
  links: [httpBatchLink({ url: "/api/trpc" })],
});
