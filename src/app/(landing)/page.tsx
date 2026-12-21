import type { Metadata } from "next"
import { Chapters } from "@/components/landing/chapters"
import { ClosingCta } from "@/components/landing/closing-cta"
import { Hero } from "@/components/landing/hero"

export const metadata: Metadata = {
  title: { absolute: "Poteto UI: components for AI chat interfaces" },
  description: "Open-source React components for chat, voice and agents. Install individual components or start with a complete chat app using the shadcn CLI.",
  alternates: { canonical: "/" },
}

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Chapters />
      <ClosingCta />
    </>
  )
}
