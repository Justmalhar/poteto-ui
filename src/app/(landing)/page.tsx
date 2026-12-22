import type { Metadata } from "next"
import { catalog } from "@/catalog/generated"
import { Chapters } from "@/components/landing/chapters"
import { Hero } from "@/components/landing/hero"
import { LibraryIndex } from "@/components/landing/library-index"
import { Start } from "@/components/landing/start"
import { SiteJsonLd } from "@/components/docs/json-ld"

export const metadata: Metadata = {
  title: { absolute: "Poteto UI: React components for AI chat, agents and dashboards" },
  description: "Open-source React components for AI chat, agents and dashboards, built on Base UI and Tailwind CSS. One shadcn command adds a working chat screen to your app.",
  alternates: { canonical: "/" },
}

export default function LandingPage() {
  return (
    <>
      <SiteJsonLd />
      <Hero total={catalog.filter((item) => item.tier !== "foundation").length} />
      <Chapters />
      <LibraryIndex />
      <Start />
    </>
  )
}
