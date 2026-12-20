import type { Metadata } from "next"
import { navGroups } from "@/components/docs/nav"
import { COLUMN, Chapter } from "@/components/landing/chapter"
import { Chapters } from "@/components/landing/chapters"
import { ClosingCta } from "@/components/landing/closing-cta"
import { ComponentIndex } from "@/components/landing/component-index"
import { DesignSystem } from "@/components/landing/design-system"
import { Hero } from "@/components/landing/hero"
import { Numbers } from "@/components/landing/numbers"
import { ScrollStory } from "@/components/landing/scroll-story"

export const metadata: Metadata = {
  title: { absolute: "Poteto UI: components for AI chat interfaces" },
  description:
    "Threads, composers, reasoning, tool calls, answer cards, dashboards and full templates, installed as source with the shadcn CLI.",
  alternates: { canonical: "/" },
}

export default function LandingPage() {
  const groups = navGroups()
  const installable = groups.filter((group) => group.tier !== "foundation")
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  const added = installable.reduce((sum, group) => sum + group.items.filter((item) => item.release === "v0.2").length, 0)
  const demos = groups.reduce((sum, group) => sum + group.items.reduce((count, item) => count + item.demos.length, 0), 0)
  const templates = groups.find((group) => group.tier === "template")?.items.length ?? 0

  return (
    <>
      <Hero added={added} />
      <ScrollStory />
      <Chapters groups={groups} />
      <Numbers
        figures={[
          { value: total, label: "components" },
          { value: demos, label: "live demos" },
          { value: groups.length, label: "tiers" },
          { value: templates, label: "finished templates" },
        ]}
      />
      <Chapter
        id="foundations"
        eyebrow="Foundations"
        title="One set of tokens under everything."
        lead="Every grey is ink mixed into the surface, so the same classes hold in light and in dark."
      >
        <div className={`${COLUMN} mt-12 md:mt-16`}>
          <DesignSystem />
        </div>
      </Chapter>
      <Chapter id="index" eyebrow="Index" title="Every component." lead={`${total} pages, each with live demos, props and the install command.`}>
        <ComponentIndex groups={groups} />
      </Chapter>
      <ClosingCta />
    </>
  )
}
