import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import type { Tier } from "@/catalog/types"
import { Demo } from "@/components/docs/demo"
import { findItem, navGroups, slimItem } from "@/components/docs/nav"
import { ShowcaseCard } from "@/components/docs/showcase-card"
import { cn } from "@/lib/utils"
import { LiveMount } from "./live-mount"
import { TemplateStage } from "./template-stage"

const screens = ["chat-starter", "coding-agent", "research-chat", "image-studio"].map((slug) => {
  const item = findItem(slug)!
  return { name: item.name, title: item.title, demo: item.demos[0].id }
})

const groups = navGroups()
function Heading({ tier, title }: { tier: Tier; title: string }) {
  const group = groups.find((item) => item.tier === tier)!
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 id={tier} className="font-display text-[28px]/8 font-semibold tracking-[-0.04em] sm:text-[40px]/[46px]">{title}</h2>
      <Link href={group.href} className="press focus-ring inline-flex h-9 items-center gap-2 rounded-full bg-wash-faint px-4 text-ui font-medium hover:bg-wash">
        View all {group.items.length}<span className="sr-only"> {group.title}</span><ArrowRightIcon aria-hidden className="size-4" />
      </Link>
    </div>
  )
}

function Example({ slug, className }: { slug: string; className?: string }) {
  const item = findItem(slug)!
  return (
    <article className={cn("flex min-w-0 flex-col rounded-xl bg-stage", className)}>
      <Link href={`/components/${slug}`} className="focus-ring group flex items-center justify-between gap-3 rounded-full px-6 pt-5 pb-2 text-label font-medium">
        {item.title}
        <ArrowUpRightIcon aria-hidden className="size-4 text-ink-64 group-hover:text-foreground" />
      </Link>
      <LiveMount className="flex min-h-60 flex-1 items-center justify-center p-4 sm:p-6">
        <Demo id={`${slug}/${item.demos[0].id}`} />
      </LiveMount>
    </article>
  )
}

export function Chapters() {
  return (
    <div className="mx-auto flex max-w-[1248px] flex-col gap-20 px-5 pt-12 md:gap-28 md:px-8">
      <section aria-labelledby="template">
        <Heading tier="template" title="Chat templates" />
        <TemplateStage screens={screens} />
      </section>
      <section aria-labelledby="ai">
        <Heading tier="ai" title="Inside the conversation" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          <Example slug="agent-plan" className="lg:col-span-5 lg:row-span-2" />
          <Example slug="tool-approval" className="lg:col-span-7" />
          <Example slug="agent-thinking" className="lg:col-span-3" />
          <Example slug="context-meter" className="lg:col-span-4" />
        </div>
      </section>
      <section aria-labelledby="generative">
        <Heading tier="generative" title="Rich answers" />
        <div className="grid gap-4 md:grid-cols-2">
          <Example slug="place-card" />
          <Example slug="stock-card" />
        </div>
      </section>
      <section aria-labelledby="dashboard">
        <Heading tier="dashboard" title="Agent dashboards" />
        <div className="grid gap-4 md:grid-cols-2">
          {["mission-control", "model-analytics"].map((slug) => (
            <ShowcaseCard key={slug} item={slimItem(findItem(slug)!)} />
          ))}
        </div>
      </section>
    </div>
  )
}
