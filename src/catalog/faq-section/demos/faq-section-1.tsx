import { FaqSection } from "@/components/sections/faq-section"
import { FAQS } from "@/components/sections/faq-section-data"

export default function FaqSectionStacked() {
  return <FaqSection items={FAQS.slice(0, 6)} />
}
