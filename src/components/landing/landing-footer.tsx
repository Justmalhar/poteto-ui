import Link from "next/link"
import { Logo } from "@/components/docs/logo"
import { tierHref } from "@/components/docs/nav"
import { GITHUB_URL } from "@/app/_brand/site"

const COLUMNS = [
  {
    title: "Library",
    links: [
      { href: "/components", label: "All components" },
      { href: tierHref("ai"), label: "AI Elements" },
      { href: tierHref("generative"), label: "Generative UI" },
      { href: tierHref("base"), label: "Base" },
      { href: tierHref("dashboard"), label: "Dashboards" },
      { href: tierHref("template"), label: "Templates" },
      { href: tierHref("section"), label: "Sections" },
    ],
  },
  {
    title: "Docs",
    links: [
      { href: "/docs/introduction", label: "Introduction" },
      { href: "/docs/installation", label: "Installation" },
      { href: "/docs/streaming", label: "Streaming chat" },
      { href: "/docs/theming", label: "Theming" },
      { href: "/docs/mcp", label: "MCP server" },
    ],
  },
  {
    title: "Source",
    links: [{ href: GITHUB_URL, label: "GitHub" }],
  },
]

export function LandingFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1264px] px-5 pt-6 pb-12 md:px-8">
      <div className="flex flex-col gap-10 pt-10 md:flex-row md:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Logo />
          <p className="px-2 text-ui font-normal text-muted-foreground">
            Components for AI chat interfaces, built on Base UI, Tailwind CSS and motion.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 px-2 sm:grid-cols-3 md:gap-16">
          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h3 className="text-caption font-medium text-muted-foreground">{column.title}</h3>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="focus-ring rounded-xs text-ui font-normal text-ink-64 transition-colors duration-[160ms] hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
