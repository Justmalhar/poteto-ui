import { FaqSection } from "@/components/sections/faq-section"

export default function FaqSectionSplit() {
  return (
    <FaqSection
      layout="split"
      surface="stage"
      eyebrow="Help"
      title="Before you ask."
      description="The questions teams raise in their first week, with straight answers."
      contact={{ text: "Need something else?", label: "Book a call", href: "#" }}
    />
  )
}
