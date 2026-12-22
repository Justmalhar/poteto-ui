import type * as React from "react"
import type { SiteHeaderProps } from "@/components/sections/site-header"
import type { SiteFooterProps } from "@/components/sections/site-footer"
import { HandoffScene, LanguageScene, LearnScene, LimitScene, NightShiftScene, PolicyScene } from "@/components/templates/landing-page-scenes"
import { SupportDeskScene } from "@/components/templates/landing-page-hero"
import type { LandingSection } from "@/components/templates/landing-page"

type LandingContent = {
  brand: { name: string; mark?: React.ReactNode; href?: string }
  header: SiteHeaderProps
  /** The page from top to bottom. Move, repeat or delete an entry and the page follows. */
  sections: LandingSection[]
  footer: SiteFooterProps
}

function MarlowMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2a10 10 0 1 0 10 10h-6a4 4 0 1 1-4-4Z" />
      <circle cx="18.5" cy="5.5" r="3.5" />
    </svg>
  )
}

const START = { label: "Start for free", href: "#pricing" }

/** One product's whole site. Marlow, its customers and every figure here are invented. */
const MARLOW: LandingContent = {
  brand: { name: "Marlow", mark: <MarlowMark />, href: "#" },
  header: {
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Integrations", href: "#integrations" },
      { label: "Pricing", href: "#pricing" },
      { label: "Questions", href: "#questions" },
    ],
    announcement: { badge: "New", label: "Marlow now answers in 24 languages", href: "#features" },
    primaryAction: START,
  },
  sections: [
    {
      section: "hero",
      announcement: null,
      title: "Support that asks before it acts.",
      description: "Marlow reads each ticket, checks the order and writes the reply. Refunds, parcels and promises wait for your yes.",
      primaryAction: START,
      secondaryAction: { label: "See how it works", href: "#how-it-works" },
      media: <SupportDeskScene />,
    },
    {
      section: "logos",
      title: "Shops with nobody on the night shift",
      items: [
        { name: "Copperpot", style: "serif" },
        { name: "Northwind", style: "display", glyph: "ring" },
        { name: "fieldnote", style: "rounded", glyph: "bars" },
        { name: "Orbital", style: "caps", glyph: "diamond" },
        { name: "Kestrel", style: "display", glyph: "slash" },
        { name: "lumen", style: "mono", glyph: "dot" },
        { name: "Tidepool", style: "serif" },
        { name: "mintwave", style: "rounded", glyph: "dot" },
      ],
    },
    { section: "how-it-works", id: "how-it-works", eyebrow: null },
    {
      section: "bento",
      id: "features",
      eyebrow: null,
      title: "Good with customers. Honest with you.",
      description: "Everything below is running. Press what looks pressable.",
      tiles: [
        { id: "night", size: "tall", title: "Works the night shift", description: "You start the day with the hard tickets, not all of them.", scene: <NightShiftScene /> },
        { id: "learn", size: "wide", title: "Learns from your edits", description: "Change a draft once. Marlow writes the next one your way, and shows the rule it took from it.", scene: <LearnScene /> },
        { id: "policy", title: "Quotes your own rules", description: "Each promise links to the line that allows it.", scene: <PolicyScene /> },
        { id: "languages", title: "Replies in their language", description: "You can read every word in yours.", scene: <LanguageScene /> },
        { id: "handoff", size: "wide", title: "Knows when to call you", description: "You get the short version, so nobody has to explain it twice.", scene: <HandoffScene /> },
        { id: "limit", title: "Gets the freedom you give it", description: "Drag the limit. Everything above it still waits for you.", scene: <LimitScene /> },
      ],
    },
    {
      section: "testimonials",
      layout: "featured",
      eyebrow: null,
      title: "From the people who say yes.",
      description: null,
      items: [
        { quote: "We went from 300 open tickets on a Monday to 40, and I approved every refund myself.", highlight: "I approved every refund myself", name: "Priya Raman", role: "Head of Support", company: "Copperpot" },
        { quote: "It told a customer it did not know and passed her to me. That is when I started to trust it.", highlight: "It told a customer it did not know", name: "Daniel Okafor", role: "Founder", company: "Fieldnote" },
        { quote: "Our replies still sound like us. After two weeks of edits I stopped making them.", highlight: "still sound like us", name: "Mei Tanaka", role: "Customer Care Lead", company: "Tidepool" },
      ],
    },
    { section: "integrations", id: "integrations", eyebrow: null, hub: { name: "Marlow", icon: <MarlowMark className="size-7" /> } },
    {
      section: "pricing",
      id: "pricing",
      eyebrow: null,
      title: "Pay for solved tickets.",
      description: "Drafts, handoffs and tickets a customer reopens are free.",
      note: "Prices in US dollars. Local taxes are added at checkout.",
      plans: [
        {
          id: "starter",
          name: "Starter",
          description: "For a shop with one inbox.",
          price: { monthly: 0, yearly: 0 },
          cta: "Start for free",
          href: "#start",
          features: [{ label: "50 solved tickets a month" }, { label: "One inbox" }, { label: "Approvals on every action" }, { label: "Learns from your edits", included: false }, { label: "Shared team queue", included: false }],
        },
        {
          id: "team",
          name: "Team",
          description: "For a support team that shares a queue.",
          price: { monthly: 90, yearly: 75 },
          cta: "Try Team for 14 days",
          href: "#team",
          recommended: true,
          badge: "Most chosen",
          features: [{ label: "500 solved tickets a month" }, { label: "Up to five inboxes" }, { label: "Rules for what needs a yes" }, { label: "Learns from your edits" }, { label: "Shared team queue" }],
        },
        {
          id: "business",
          name: "Business",
          description: "For several brands and busy seasons.",
          price: { monthly: 360, yearly: 300 },
          cta: "Try Business for 14 days",
          href: "#business",
          features: [{ label: "3,000 solved tickets a month" }, { label: "Unlimited inboxes" }, { label: "Two person approval" }, { label: "Single sign-on and audit log" }, { label: "Data kept in the US or EU" }],
        },
      ],
    },
    {
      section: "faq",
      id: "questions",
      layout: "split",
      eyebrow: null,
      title: "Before you connect it.",
      description: null,
      contact: { text: "Something else?", label: "Write to us", href: "#contact" },
      items: [
        { question: "Can Marlow send money without me?", answer: "No. Refunds, credits and shipments wait for a yes until you write a rule that says otherwise, such as refunds under $20 for damaged items. You can delete a rule at any time." },
        { question: "What happens when it does not know?", answer: "It says so and passes the ticket to a person, with a summary and a list of what it already checked. It does not guess about safety, health or legal questions." },
        { question: "Do my customers know they are talking to an AI?", answer: "Yes. Every reply it sends alone is signed as Marlow, and a customer can ask for a person in any message. Replies you approve go out under your name." },
        { question: "Which help desks does it work with?", answer: "Any shared inbox that supports IMAP, and the common help desks through their own APIs. Setup takes about ten minutes and changes nothing in your existing tickets." },
        { question: "Is our data used to train models?", answer: "No. Your tickets, edits and policies are used for your own replies and nothing else. Delete the workspace and they are gone within 30 days." },
        { question: "What counts as a solved ticket?", answer: "One that Marlow answered and the customer did not reopen within seven days. If it is reopened, we take it off the bill." },
      ],
    },
    {
      section: "cta",
      variant: "ink",
      title: "Come back to a shorter queue.",
      description: "Connect one inbox tonight. Marlow only writes drafts until you say otherwise.",
      primaryAction: START,
      secondaryAction: { label: "Talk to us", href: "#contact" },
    },
  ],
  footer: {
    tagline: "The support agent that asks first.",
    newsletter: false,
    legal: "© 2026 Marlow Software Ltd.",
    status: { label: "All systems normal", href: "#status", tone: "ok" },
    columns: [
      { title: "Product", links: [{ label: "How it works", href: "#how-it-works" }, { label: "Features", href: "#features" }, { label: "Integrations", href: "#integrations" }, { label: "Pricing", href: "#pricing" }] },
      { title: "Help", links: [{ label: "Guides", href: "#guides" }, { label: "API reference", href: "#api" }, { label: "Status", href: "#status" }, { label: "Contact", href: "#contact" }] },
      { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Customers", href: "#customers" }, { label: "Careers", href: "#careers" }, { label: "Security", href: "#security" }] },
    ],
  },
}

export { MARLOW, MarlowMark }
export type { LandingContent }
