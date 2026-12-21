import type { Metadata } from "next"
import { IndexHeader, allTierSections } from "@/components/docs/tier-index"
import { TierGallery } from "@/components/docs/tier-gallery"

export const metadata: Metadata = {
  title: "Components",
  description: "Everything an AI chat interface needs, drawn from one set of tokens so every piece fits the next.",
  alternates: { canonical: "/components" },
}

export default function ComponentsIndex() {
  return (
    <div className="flex flex-col gap-8 pt-8">
      <IndexHeader title="Components">
        Explore live examples, inspect their source and install the pieces you need.
      </IndexHeader>
      <TierGallery sections={allTierSections()} label="Tiers" />
    </div>
  )
}
