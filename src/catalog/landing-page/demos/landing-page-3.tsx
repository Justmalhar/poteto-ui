"use client"

import { AudioLinesIcon, EarIcon, LockIcon, PencilLineIcon } from "lucide-react"
import { LandingPage, type LandingContent } from "@/components/templates/landing-page"
import { VoiceScene } from "@/components/sections/bento-section"

const TERN: LandingContent = {
  brand: { name: "Tern", mark: <AudioLinesIcon aria-hidden className="size-5" />, href: "#" },
  header: { links: [{ label: "Why Tern", href: "#tern-why" }], signIn: null, primaryAction: null },
  sections: [
    {
      section: "hero",
      layout: "split",
      announcement: { label: "Opening to 200 people in February", href: "#tern-why" },
      title: "Say it once. It gets done.",
      description: "Tern is an assistant for people who think while they walk. Talk to it, put the phone away, and read the result later.",
      waitlist: true,
      media: <div className="h-[420px]"><VoiceScene /></div>,
    },
    {
      section: "features",
      id: "tern-why",
      eyebrow: null,
      title: "Made for one ear and no screen.",
      description: null,
      items: [
        { icon: <EarIcon />, title: "Waits for you to finish", description: "Pause to think. It does not jump in when you go quiet." },
        { icon: <PencilLineIcon />, title: "Leaves it in writing", description: "Every talk ends as a short note with what was decided and what it did." },
        { icon: <LockIcon />, title: "Forgets the sound", description: "The recording is deleted once the note exists. You keep the words." },
      ],
    },
  ],
  footer: { tagline: "Say it once.", newsletter: false, columns: [], status: null, legal: "© 2026 Tern" },
}

export default function LandingPageBeforeLaunch() {
  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <LandingPage content={TERN} />
    </div>
  )
}
