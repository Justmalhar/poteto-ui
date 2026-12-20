"use client"

import { HeroSection } from "@/components/sections/hero-section"

// Resolves after a short beat so the button shows its loading state, as a real request would.
const join = (email: string) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (email.endsWith("@example.com") ? reject(new Error("That address is already on the list.")) : resolve()), 900)
  )

export default function HeroSectionWaitlist() {
  return (
    <HeroSection
      announcement={{ badge: "Beta", label: "Poteto for teams opens in March", href: "#" }}
      title="Your team's second brain, on call."
      description="Poteto joins your workspace, learns how your team writes and drafts the first version of almost anything."
      waitlist={{ onJoin: join }}
      media={null}
    />
  )
}
