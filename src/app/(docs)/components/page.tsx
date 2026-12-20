import type { Metadata } from "next"
import { ShowcaseCard } from "@/components/docs/showcase-card"
import { byCategory, navGroups } from "@/components/docs/nav"
import { TIER_CATEGORIES } from "@/catalog/types"

export const metadata: Metadata = {
  title: "Components",
  description: "Everything an AI chat interface needs, drawn from one set of tokens so every piece fits the next.",
  alternates: { canonical: "/components" },
}

export default function ComponentsIndex() {
  const groups = navGroups()
  const installable = groups.filter((group) => group.tier !== "foundation").reduce((sum, group) => sum + group.items.length, 0)
  return (
    <div className="flex flex-col gap-16 pt-8">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-[28px] leading-9 font-semibold tracking-[-0.012em]">Components</h1>
        <p className="text-prose text-muted-foreground">
          Everything an AI chat interface needs, drawn from one set of tokens so every piece fits the next. {installable} components
          install with one command; the foundations below document the tokens they share.
        </p>
      </header>
      {groups.map((group) => (
        <section key={group.tier} id={group.tier} className="flex scroll-mt-20 flex-col gap-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h2 className="text-heading font-medium">{group.title}</h2>
            <span className="text-ui text-muted-foreground tabular-nums">{group.items.length}</span>
            <span className="basis-full text-ui font-normal text-muted-foreground sm:basis-auto">{group.blurb}</span>
          </div>
          {TIER_CATEGORIES[group.tier] ? (
            byCategory(group.items).map((run) => (
              <div key={run.category} className="flex flex-col gap-3">
                <h3 className="text-label font-medium text-ink-64">{run.category}</h3>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {run.items.map((item) => (
                    <ShowcaseCard key={item.name} item={item} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {group.items.map((item) => (
                <ShowcaseCard key={item.name} item={item} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
