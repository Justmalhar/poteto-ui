"use client"

import { ContactSection } from "@/components/sections/contact-section"

const send = () => new Promise<void>((resolve) => setTimeout(resolve, 1200))

export default function ContactSectionDefault() {
  return <ContactSection onSubmit={send} />
}
