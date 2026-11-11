import type { NextConfig } from "next";

// Static export: the site is plain HTML, CSS and JSON, served by GitHub Pages.
const nextConfig: NextConfig = {
  output: "export",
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
