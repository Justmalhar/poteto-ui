import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Docs pages show component source, which they read from disk again when their cache expires.
  outputFileTracingIncludes: {
    "/{components,docs}/**": ["src/{components,catalog}/**/*.{ts,tsx}"],
  },
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
