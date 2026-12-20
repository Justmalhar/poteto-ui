import { FaqSection } from "@/components/sections/faq-section"

export default function FaqSectionSearchable() {
  return (
    <FaqSection
      searchable
      title="Search the answers."
      description="Type a word like data, tools or cancel to narrow the list."
    />
  )
}
