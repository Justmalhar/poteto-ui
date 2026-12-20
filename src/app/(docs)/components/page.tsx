import type { Metadata } from "next"
import { ShowcaseCard } from "@/components/docs/showcase-card"
import { navGroups } from "@/components/docs/nav"

export const metadata: Metadata = { title: "Components" }

export default function ComponentsIndex() {
  const groups = navGroups()
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  return (
    <div className="flex flex-col gap-16 pt-8">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-[28px] leading-9 font-semibold tracking-[-0.012em]">Components</h1>
        <p className="text-prose text-muted-foreground">
          {total} components for AI chat interfaces, built on an owned base layer and installed with{" "}
          <code className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">bunx shadcn add @poteto/name</code>.
          Everything shares the same tokens, so it all fits together.
        </p>
      </header>
      {groups.map((group) => (
        <section key={group.tier} id={group.tier} className="flex scroll-mt-20 flex-col gap-5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-heading font-medium">{group.title}</h2>
            <span className="text-ui text-muted-foreground tabular-nums">{group.items.length}</span>
            <span className="text-ui text-muted-foreground">{group.blurb}</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {group.items.map((item) => (
              <ShowcaseCard key={item.name} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
