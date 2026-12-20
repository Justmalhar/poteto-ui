import type { Metadata } from "next"
import { navGroups } from "@/components/docs/nav"
import { IndexHeader, allTierSections } from "@/components/docs/tier-index"
import { TierGallery } from "@/components/docs/tier-gallery"

export const metadata: Metadata = {
  title: "Components",
  description: "Everything an AI chat interface needs, drawn from one set of tokens so every piece fits the next.",
  alternates: { canonical: "/components" },
}

export default function ComponentsIndex() {
  const groups = navGroups()
  const installable = groups.filter((group) => group.tier !== "foundation").reduce((sum, group) => sum + group.items.length, 0)
  return (
    <div className="flex flex-col gap-8 pt-8">
      <IndexHeader title="Components">
        Everything an AI chat interface needs, drawn from one set of tokens so every piece fits the next. {installable} components install
        with one command; the foundations document the tokens they share.
      </IndexHeader>
      <TierGallery sections={allTierSections()} label="Tiers" />
    </div>
  )
}
