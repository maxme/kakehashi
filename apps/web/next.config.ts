import { execSync } from "node:child_process";
import type { NextConfig } from "next";

// Serve the site under a sub-path when BASE_PATH is set at build time (see src/lib/base-path.ts).
const basePath = process.env.BASE_PATH || undefined;

// Version shown in the footer: the number of commits. Docker builds have no .git, so they get it
// from APP_VERSION (see deploy scripts / Dockerfile).
function appVersion() {
  if (process.env.APP_VERSION) return process.env.APP_VERSION;
  try {
    return execSync("git rev-list --count HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "", NEXT_PUBLIC_APP_VERSION: appVersion() },
  cacheComponents: true,
  partialPrefetching: true,
  // Workspace packages are published as TypeScript source.
  transpilePackages: ["@kakehashi/api", "@kakehashi/core", "@kakehashi/db"],
  // Kanji details now live beside the search results; keep old kanji links working.
  async redirects() {
    return [
      { source: "/kanji/:literal", destination: "/search?k=:literal", permanent: true },
      { source: "/vocabulaire", destination: "/explore", permanent: true },
      { source: "/vocabulaire/argot", destination: "/explore/slang", permanent: true },
      { source: "/vocabulaire/:path*", destination: "/explore/:path*", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
