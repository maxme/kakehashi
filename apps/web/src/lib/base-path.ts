/**
 * Path prefix when the site is served under a sub-path (e.g. "/japanese/kakehashi" behind a
 * reverse proxy), set with BASE_PATH at build time; empty otherwise. Next.js adds it to pages,
 * links and assets by itself; URLs built by hand (API calls) must add it.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
