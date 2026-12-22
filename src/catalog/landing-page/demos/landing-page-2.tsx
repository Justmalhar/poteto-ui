"use client"

import { BoxIcon } from "lucide-react"
import { LandingPage, type LandingContent } from "@/components/templates/landing-page"
import { QUICKSTART_LANGUAGES } from "@/components/sections/quickstart-section"

const START = { label: "Get an API key", href: "#russet-start" }

const RUSSET: LandingContent = {
  brand: { name: "Russet", mark: <BoxIcon aria-hidden className="size-5" />, href: "#" },
  header: {
    links: [
      { label: "Quickstart", href: "#russet-quickstart" },
      { label: "Results", href: "#russet-results" },
      { label: "Pricing", href: "#russet-pricing" },
    ],
    signIn: null,
    primaryAction: START,
  },
  sections: [
    {
      section: "hero",
      layout: "minimal",
      announcement: { badge: "New", label: "Russet 2 reads 400 pages at once", href: "#russet-results" },
      title: "A model that says when it is unsure.",
      description: "One API for answers, tool calls and long files. Each claim comes with a confidence you can act on.",
      primaryAction: START,
      secondaryAction: { label: "See the code", href: "#russet-quickstart" },
    },
    {
      section: "quickstart",
      id: "russet-quickstart",
      eyebrow: null,
      title: "Change two lines.",
      description: "Keep the SDK you have. Point it at Russet and press Run.",
      languages: QUICKSTART_LANGUAGES.map((language) => ({
        ...language,
        install: language.install.replaceAll("POTETO", "RUSSET"),
        code: language.code.replaceAll("poteto-1", "russet-2").replaceAll("poteto", "russet").replaceAll("POTETO", "RUSSET"),
      })),
      primaryAction: START,
      secondaryAction: null,
    },
    { section: "benchmark", id: "russet-results", eyebrow: null },
    {
      section: "pricing",
      id: "russet-pricing",
      eyebrow: null,
      title: "Pay for what you send.",
      description: null,
      note: null,
      defaultBilling: "monthly",
      plans: [
        { id: "try", name: "Try it", description: "Enough to build a prototype.", price: { monthly: 0, yearly: 0 }, cta: "Get an API key", href: "#russet-start", features: [{ label: "$5 of credit" }, { label: "60 requests a minute" }] },
        { id: "build", name: "Build", description: "Billed by the token, no commitment.", price: { monthly: 20, yearly: 20 }, cta: "Add a card", href: "#russet-start", recommended: true, features: [{ label: "$20 of credit each month" }, { label: "4,000 requests a minute" }, { label: "Batch jobs at half price" }] },
      ],
    },
    { section: "cta", title: "Your first call is free.", description: null, primaryAction: START, secondaryAction: null, install: "bun add openai" },
  ],
  footer: { tagline: "A model that says when it is unsure.", newsletter: false, columns: [], legal: "© 2026 Russet Labs" },
}

export default function LandingPageDeveloper() {
  return (
    <div className="mx-auto h-[760px] w-full max-w-[390px] overflow-hidden rounded-lg bg-background shadow-ring">
      <LandingPage content={RUSSET} />
    </div>
  )
}
