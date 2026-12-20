import { FEATURES, FeatureGrid } from "@/components/sections/feature-grid"

export default function FeatureGridCards() {
  return (
    <FeatureGrid
      variant="cards"
      columns={4}
      items={FEATURES}
      eyebrow="Everything included"
      title="One assistant, every part of the job."
      description="No add-ons and no seat tiers for the basics. Every workspace gets all eight from day one."
    />
  )
}
