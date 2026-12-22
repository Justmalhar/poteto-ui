export type DocsLink = { href: string; title: string; description: string }

// `description` is the line under a link. `headline` and `summary` are the title and description search engines show.
export const GUIDES: (DocsLink & { headline: string; summary: string })[] = [
  {
    href: "/docs/introduction",
    title: "Introduction",
    description: "What Poteto UI is and how its tiers fit together",
    headline: "Introduction: what the library covers",
    summary: "Poteto UI is a shadcn registry of React components for AI chat interfaces. See what each tier covers, how the source reaches your project and the rules it follows.",
  },
  {
    href: "/docs/installation",
    title: "Installation",
    description: "Set up a project and get a working chat screen with one command",
    headline: "Installation with the shadcn CLI",
    summary: "Add Poteto UI to a Next.js and Tailwind CSS app with one shadcn CLI command. It sets up the registry, the theme and the fonts, and adds a working chat screen.",
  },
  {
    href: "/docs/mcp",
    title: "MCP server",
    description: "Let your coding agent find, read and install components",
    headline: "MCP server for coding agents",
    summary: "Connect Claude Code, Cursor, VS Code, Codex or Claude to Poteto UI with one address. Your agent searches the components, reads their props and installs them.",
  },
  {
    href: "/docs/streaming",
    title: "Streaming chat",
    description: "Connect a thread to an HTTP stream and handle cancellation",
    headline: "Streaming chat in Next.js",
    summary: "Build a streaming AI chat in Next.js: a route that sends text as it is written, a client that reads the stream, and a Stop button that keeps the words on screen.",
  },
  {
    href: "/docs/theming",
    title: "Theming",
    description: "Ink, the wash ladder, radii, type, motion and dark mode",
    headline: "Theming and dark mode",
    summary: "Change the look of every Poteto component from one set of CSS variables: ink and surface colors, radii, the type scale, motion curves and dark mode.",
  },
]
