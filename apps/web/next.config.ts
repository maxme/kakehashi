import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
