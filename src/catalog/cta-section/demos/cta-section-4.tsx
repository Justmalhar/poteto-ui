import { CtaSection } from "@/components/sections/cta-section"

export default function CtaSectionInk() {
  return (
    <CtaSection
      variant="ink"
      title="Ship the assistant your users keep asking for."
      description="Add a composer with keyboard shortcuts, file attachments and a stop button."
      primaryAction={{ label: "Start building", href: "/docs/installation" }}
      secondaryAction={{ label: "View composer", href: "/components/composer" }}
      install={{ slug: "composer" }}
    />
  )
}
