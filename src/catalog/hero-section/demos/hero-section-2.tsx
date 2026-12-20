import { HeroSection } from "@/components/sections/hero-section"

export default function HeroSectionSplit() {
  return (
    <HeroSection
      layout="split"
      announcement={{ label: "Read the launch post", href: "#" }}
      title="Answers from your own docs."
      description="Connect a drive, a wiki or a repo. Poteto cites the page behind every answer, so your team can check it in one click."
      primaryAction={{ label: "Connect a source", href: "#" }}
      secondaryAction={{ label: "See how it works", href: "#" }}
      note="Free for teams up to five. No card needed."
    />
  )
}
