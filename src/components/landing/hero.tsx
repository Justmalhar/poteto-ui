import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { SITE_URL } from "@/app/_brand/site"
import coast from "@/app/(landing)/coast.webp"
import coastNight from "@/app/(landing)/coast-night.webp"
import { ProviderIcon } from "@/components/ai/icons"
import { CopyCommand } from "@/components/sections/cta-section-command"
import { startArgs } from "@/components/sections/install-command-data"
import { HeroStage } from "./hero/hero-stage"

// Drawn here on the server, so the page does not download the logos of every provider.
const models = [
  { id: "opus", name: "Claude Opus 5.6", icon: <ProviderIcon provider="claude" /> },
  { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" /> },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" /> },
]

export function Hero({ total }: { total: number }) {
  return (
    <section aria-labelledby="hero-title">
      {/* The artwork is a CSS background, which browsers find late and fetch at low priority. */}
      <link rel="preload" as="image" type="image/webp" href={coast.src} media="(prefers-color-scheme: light)" fetchPriority="high" />
      <link rel="preload" as="image" type="image/webp" href={coastNight.src} media="(prefers-color-scheme: dark)" fetchPriority="high" />
      <HeroStage
        models={models}
        aside={
          <>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.25rem)]/[1.06] font-semibold tracking-[-0.045em]">Take any part.</h2>
            <p className="mt-4 max-w-[19rem] text-title/6 font-normal text-white/80">
              Every piece of this reply is a component. Each one installs on its own, and the source lands in your project.
            </p>
          </>
        }
      >
        <h1 id="hero-title" className="font-display text-[clamp(2.25rem,6vw,5.75rem)]/[1.02] font-semibold tracking-[-0.048em]">
          The building blocks<br />of AI interfaces.
        </h1>
        <p className="mt-5 max-w-[33rem] text-title font-normal text-balance sm:text-[18px]/7">
          {total} open-source React components for chat, agents and dashboards. One command puts a chat screen in your app.
        </p>
        <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 lg:flex-row">
          <Link href="/docs/installation" className="press focus-ring inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-white px-6 text-label font-medium text-black hover:bg-white/90">
            Get started <ArrowRightIcon className="size-4" />
          </Link>
          <CopyCommand command={{ args: startArgs(SITE_URL) }} className="coast-command lg:max-w-[668px]" />
        </div>
      </HeroStage>
    </section>
  )
}
