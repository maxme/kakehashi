import type { NextConfig } from "next";

// Serve the site under a sub-path when BASE_PATH is set at build time (see src/lib/base-path.ts).
const basePath = process.env.BASE_PATH || undefined;

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "" },
  cacheComponents: true,
  partialPrefetching: true,
  // Workspace packages are published as TypeScript source.
  transpilePackages: ["@kakehashi/api", "@kakehashi/core", "@kakehashi/db"],
  // Kanji details now live beside the search results; keep old kanji links working.
  async redirects() {
    return [{ source: "/kanji/:literal", destination: "/search?k=:literal", permanent: true }];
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
