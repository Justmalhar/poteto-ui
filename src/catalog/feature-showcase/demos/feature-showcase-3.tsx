import { FeatureShowcase, SHOWCASE_ITEMS } from "@/components/sections/feature-showcase"

export default function FeatureShowcaseSingle() {
  return (
    <FeatureShowcase
      eyebrow={null}
      title="Built for the moment it matters."
      description="Poteto stops and asks whenever an action reaches outside your workspace."
      items={SHOWCASE_ITEMS.filter((item) => item.id === "approval")}
    />
  )
}
