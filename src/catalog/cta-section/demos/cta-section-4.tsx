import { CtaSection } from "@/components/sections/cta-section"

export default function CtaSectionInk() {
  return (
    <CtaSection
      variant="ink"
      title="Ship the assistant your users keep asking for."
      description="Start on the free tier and scale to millions of messages without changing a line."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "See pricing", href: "#" }}
      install="npx poteto init"
    />
  )
}
