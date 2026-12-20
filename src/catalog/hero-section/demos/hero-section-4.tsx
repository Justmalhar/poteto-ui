import { HeroSection } from "@/components/sections/hero-section"

export default function HeroSectionMinimal() {
  return (
    <HeroSection
      layout="minimal"
      announcement={null}
      title="Ask once. Get the work, not a lecture."
      description="Poteto turns a sentence into a finished draft, a filled table or a merged pull request, and shows every step it took."
      primaryAction={{ label: "Try Poteto", href: "#" }}
      secondaryAction={{ label: "Read the docs", href: "#" }}
    />
  )
}
