import type { NextConfig } from "next";

// Static export: the site is plain HTML, CSS and JSON, served by GitHub Pages.
// Project pages live under /<repository>/ (https://maxme.github.io/kakehashi/); the build for
// that address sets GITHUB_PAGES=true. Local builds and `next dev` stay at the root.
const basePath = process.env.GITHUB_PAGES === "true" ? "/kakehashi" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Read by the browser code that fetches the JSON files (see src/lib/dictionary.ts).
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
  // Workspace packages are published as TypeScript source.
  transpilePackages: ["@kakehashi/core"],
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
