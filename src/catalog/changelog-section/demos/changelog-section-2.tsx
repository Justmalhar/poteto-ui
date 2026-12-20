import { ChangelogSection } from "@/components/sections/changelog-section"

export default function ChangelogSectionCompact() {
  return (
    <ChangelogSection
      layout="compact"
      surface="stage"
      title="Release notes."
      description="Versions, dates and every change, one row per release."
    />
  )
}
