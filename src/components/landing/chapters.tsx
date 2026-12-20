import type { ReactNode } from "react"
import { findItem, tierHref, type NavGroup } from "@/components/docs/nav"
import type { Tier } from "@/catalog/types"
import { cn } from "@/lib/utils"
import { BaseGrid } from "./base-grid"
import { COLUMN, Chapter, ChevronLink } from "./chapter"
import { DashboardStage } from "./dashboard-stage"
import { Reveal } from "./motion"
import { HeroWell, ShowcaseRow, type Showcase } from "./showcase"
import { TemplateStage } from "./template-stage"

type ChapterSpec = { tier: Tier; title: string; lead: string; hero: ReactNode; cards: Showcase[] }

const screens = (slugs: string[]) =>
  slugs.flatMap((slug) => {
    const item = findItem(slug)
    return item ? [{ name: item.name, title: item.title.replace(" Dashboard", ""), demo: item.demos[0].id }] : []
  })

const CHAPTERS: ChapterSpec[] = [
  {
    tier: "ai",
    title: "Every state an assistant can be in.",
    lead: "Thinking, streaming, waiting for approval, running out of context. Each one is a component you own.",
    hero: <HeroWell columns={[["agent-plan/agent-plan-1"], ["tool-approval/tool-approval-2", "composer-loader/composer-loader-1"]]} />,
    cards: [
      { slug: "agent-thinking", demo: "agent-thinking-1", title: "Agent Thinking", caption: "A dot grid, a shimmering label and a live timer." },
      { slug: "context-meter", demo: "context-meter-1", title: "Context Meter", caption: "What fills the window, and Compact to free it." },
      { slug: "voice-orb", demo: "voice-orb-1", title: "Voice Orb", caption: "Listening, thinking and speaking, at a glance." },
    ],
  },
  {
    tier: "generative",
    title: "Answers as cards, not paragraphs.",
    lead: "A tool returns data and the assistant draws it: places, quotes, orders and events, all in one frame.",
    hero: <HeroWell columns={[["place-card/place-card-1"], ["stock-card/stock-card-2"]]} />,
    cards: [
      { slug: "event-card", demo: "event-card-1", title: "Event Card", caption: "A meeting with its time, call link and guests." },
      { slug: "order-status", demo: "order-status-1", title: "Order Status", caption: "Where the parcel is and when it arrives." },
      { slug: "answer-card", demo: "answer-card-1", title: "Answer Card", caption: "The frame every card shares, from loading to stale." },
    ],
  },
  {
    tier: "dashboard",
    title: "Watch the agents after you ship them.",
    lead: "Runs, traces, spend and evals as blocks that take data through props, plus finished pages to start from.",
    hero: <DashboardStage screens={screens(["mission-control", "model-analytics"])} />,
    cards: [
      { slug: "trace-waterfall", demo: "trace-waterfall-1", title: "Trace Waterfall", caption: "The slow or failing step in a run, at a glance." },
      { slug: "activity-heatmap", demo: "activity-heatmap-1", title: "Activity Heatmap", caption: "Half a year of agent work, one cell per day." },
      { slug: "model-usage", demo: "model-usage-1", title: "Model Usage", caption: "Tokens by provider, each stacked by model." },
    ],
  },
  {
    tier: "template",
    title: "Start from a finished screen.",
    lead: "Every template runs from a local script with no API key. Copy one in, then wire up your model.",
    hero: <TemplateStage screens={screens(["chat-starter", "coding-agent", "research-chat", "image-studio"])} />,
    cards: [
      { slug: "voice-assistant", demo: "voice-assistant-1", title: "Voice Assistant", caption: "An orb, a live transcript and a text mode.", screen: true },
      { slug: "agent-builder", demo: "agent-builder-1", title: "Agent Builder", caption: "Instructions, tools and a preview chat.", screen: true },
      { slug: "multi-agent-chat", demo: "multi-agent-chat-1", title: "Multi-agent Chat", caption: "A roster, handoffs and progress per agent.", screen: true },
    ],
  },
  {
    tier: "base",
    title: "The everyday parts, tuned to match.",
    lead: "Every shadcn primitive, rebuilt on Base UI with the same tokens as the AI layer.",
    hero: (
      <HeroWell className="md:px-8">
        <BaseGrid />
      </HeroWell>
    ),
    cards: [
      { slug: "calendar", demo: "calendar-1", title: "Calendar", caption: "Day cells as circles, today ringed.", base: true },
      { slug: "command", demo: "command-1", title: "Command", caption: "A palette with groups, shortcuts and search.", base: true },
      { slug: "chart", demo: "chart-1", title: "Chart", caption: "The data palette, with a mono option.", base: true },
    ],
  },
]

export function Chapters({ groups }: { groups: NavGroup[] }) {
  return CHAPTERS.map((chapter) => {
    const group = groups.find((entry) => entry.tier === chapter.tier)
    if (!group) return null
    return (
      <Chapter
        key={chapter.tier}
        id={`chapter-${chapter.tier}`}
        eyebrow={
          <>
            <span className="text-foreground">{group.title}</span>
            <span>{group.items.length}</span>
          </>
        }
        title={chapter.title}
        lead={chapter.lead}
      >
        <div className={cn(COLUMN, "mt-12 flex flex-col gap-4 md:mt-16")}>
          <Reveal>{chapter.hero}</Reveal>
          <ShowcaseRow items={chapter.cards} />
          <div className="mt-6 flex justify-center">
            <ChevronLink href={tierHref(chapter.tier)}>Browse all {group.items.length}</ChevronLink>
          </div>
        </div>
      </Chapter>
    )
  })
}
