import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The catalog imports every demo, so a dev server that visits many pages grows past 7 GB unless it drops what it can.
  experimental: { turbopackMemoryEviction: "full" },
  // Docs pages show component source, which they read from disk again when their cache expires.
  outputFileTracingIncludes: {
    "/{components,docs,md,llms-full,llms-full.txt,llms.txt,skill.md}/**": ["src/{components,catalog,hooks,lib}/**/*.{ts,tsx}", "src/app/globals.css", "skills/**/*.md"],
    "/mcp": ["src/{components,catalog,hooks,lib}/**/*.{ts,tsx}", "src/app/globals.css", "DESIGN.md"],
  },
  rewrites: async () => ({
    // An agent that asks a page for Markdown gets it at the same address, before the prerendered HTML is matched.
    beforeFiles: [
      {
        source: "/:path(docs/.+|components|components/.+|templates|dashboards|sections)",
        has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
        destination: "/md/:path",
      },
    ],
    // Every docs page answers as Markdown at <its path>.md (src/app/md).
    afterFiles: [{ source: "/:path*.md", destination: "/md/:path*" }],
    fallback: [],
  }),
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
