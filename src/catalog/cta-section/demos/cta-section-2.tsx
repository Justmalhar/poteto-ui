import { CtaSection } from "@/components/sections/cta-section"

export default function CtaSectionSlab() {
  return (
    <CtaSection
      variant="slab"
      title="Ask your first question in two minutes."
      description="Sign in with your work account, pick a source and Poteto starts reading."
      primaryAction={{ label: "Get started", href: "#" }}
      secondaryAction={{ label: "Book a walkthrough", href: "#" }}
      note="Free for 14 days on every plan. No card needed."
    />
  )
}
