import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Demo } from "@/components/docs/demo"
import { findItem, navGroups } from "@/components/docs/nav"

export const metadata: Metadata = {
  title: { absolute: "Poteto UI" },
  description: "Components for AI chat interfaces, built on an owned shadcn base.",
}

const SHOWCASE = [
  { slug: "composer", demo: "composer-2" },
  { slug: "reasoning", demo: "reasoning-1" },
  { slug: "tool-approval", demo: "tool-approval-1" },
  { slug: "weather-card", demo: "weather-card-1" },
]

export default function Home() {
  const tiers = navGroups().filter((group) => group.tier !== "foundation")
  const showcase = SHOWCASE.flatMap(({ slug, demo }) => {
    const item = findItem(slug)
    return item ? [{ item, id: `${slug}/${demo}` }] : []
  })

  return (
    <div className="flex flex-col gap-20 pt-12 pb-8 md:pt-20">
      <header className="flex flex-col items-start gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-display font-semibold">Poteto UI</h1>
          <p className="max-w-xl text-title font-normal text-muted-foreground sm:text-heading sm:font-normal">
            Components for AI chat interfaces. Threads, composers, reasoning and tool calls, built on an owned shadcn base you install
            one piece at a time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" nativeButton={false} render={<Link href="/components" />}>
            Browse components
          </Button>
          <Button size="lg" variant="secondary" nativeButton={false} render={<Link href="/docs/installation" />}>
            Get started
          </Button>
        </div>
      </header>

      <section aria-labelledby="showcase" className="flex flex-col gap-5">
        <h2 id="showcase" className="text-heading font-medium">
          Live, not screenshots
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {showcase.map(({ item, id }) => (
            <figure key={id} className="flex flex-col overflow-hidden rounded-xl bg-card shadow-ring">
              <div className="flex min-h-[280px] flex-1 items-center md:min-h-[360px] justify-center bg-stage p-4 md:p-8">
                <div className="flex w-full min-w-0 justify-center">
                  <Demo id={id} />
                </div>
              </div>
              <figcaption className="flex items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-title font-medium">{item.title}</span>
                  <span className="line-clamp-1 text-ui font-normal text-muted-foreground">{item.description}</span>
                </div>
                <Button variant="ghost" size="icon" nativeButton={false} aria-label={`Open ${item.title}`} render={<Link href={`/components/${item.name}`} />}>
                  <ArrowRightIcon />
                </Button>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="tiers" className="flex flex-col gap-5">
        <h2 id="tiers" className="text-heading font-medium">
          Four tiers, one set of tokens
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {tiers.map((group) => (
            <Link
              key={group.tier}
              href={`/components#${group.tier}`}
              className="focus-ring group flex flex-col gap-2 rounded-xl bg-stage p-6 transition-colors duration-[160ms] hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]"
            >
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-title font-medium">{group.title}</span>
                <span className="text-figure font-medium tabular-nums">{group.items.length}</span>
              </span>
              <span className="text-ui font-normal text-muted-foreground">{group.blurb}</span>
              <span className="mt-2 flex items-center gap-1 text-ui font-medium text-ink-3 transition-colors duration-[160ms] group-hover:text-foreground">
                Browse {group.title}
                <ArrowRightIcon aria-hidden className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
