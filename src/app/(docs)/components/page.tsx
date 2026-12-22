import { PageJsonLd } from "@/components/docs/json-ld"
import { pageMetadata } from "@/components/docs/pages"
import { IndexHeader, allTierSections } from "@/components/docs/tier-index"
import { TierGallery } from "@/components/docs/tier-gallery"

export const metadata = pageMetadata("/components")

export default function ComponentsIndex() {
  return (
    <div className="flex flex-col gap-8 pt-8">
      <PageJsonLd path="/components" />
      <IndexHeader title="Components">
        Explore live examples, inspect their source and install the pieces you need.
      </IndexHeader>
      <TierGallery sections={allTierSections()} label="Tiers" />
    </div>
  )
}
