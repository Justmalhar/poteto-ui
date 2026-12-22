"use client"

import { ContactSection } from "@/components/sections/contact-section"

export default function ContactSectionSupport() {
  return <ContactSection defaultNeed="support" title="Most answers are already here." description="Start typing and the closest ones move up. Send it if none fits." onSubmit={() => new Promise((resolve) => setTimeout(resolve, 1200))} />
}
