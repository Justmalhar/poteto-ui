import { ChangelogSection } from "@/components/sections/changelog-section"
import { RELEASES } from "@/components/sections/changelog-section-data"

export default function ChangelogSectionStage() {
  return (
    <ChangelogSection
      surface="stage"
      eyebrow="Updates"
      title="Shipped this quarter."
      description={null}
      releases={RELEASES.slice(0, 3)}
      more={{ label: "Subscribe to updates", href: "#" }}
    />
  )
}
