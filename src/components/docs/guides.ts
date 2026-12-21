export type DocsLink = { href: string; title: string; description: string }

export const GUIDES: DocsLink[] = [
  { href: "/docs/introduction", title: "Introduction", description: "What Poteto UI is and how its tiers fit together" },
  { href: "/docs/installation", title: "Installation", description: "Set up shadcn, add the registry and install your first component" },
  { href: "/docs/streaming", title: "Streaming chat", description: "Connect a thread to an HTTP stream and handle cancellation" },
  { href: "/docs/theming", title: "Theming", description: "Ink, the wash ladder, radii, type, motion and dark mode" },
]
