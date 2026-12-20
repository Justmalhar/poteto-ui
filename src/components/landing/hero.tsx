import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { COLUMN, ChevronLink } from "./chapter"
import { HeroChat } from "./hero-chat"
import { InstallCommand } from "./install-command"

export function Hero({ added }: { added: number }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      {/* The faint dot field, only behind the headline; it fades out before the product. */}
      <div aria-hidden className="landing-dots pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] md:h-[780px]" />
      <div className={`${COLUMN} flex flex-col items-center pt-16 text-center md:pt-28`}>
        <div className="landing-rise flex w-full flex-col items-center">
          <Link
            href="/components"
            className="focus-ring press group flex h-8 items-center gap-1 rounded-full bg-card pr-2.5 pl-3.5 text-ui font-medium shadow-ring transition-colors duration-[160ms] hover:bg-wash"
          >
            <span className="text-ink-64 transition-colors duration-[160ms] group-hover:text-foreground">
              v0.2 adds {added} <span className="hidden sm:inline">agent and dashboard </span>components
            </span>
            <ChevronRightIcon aria-hidden className="size-3.5 text-ink-3" />
          </Link>
          {/* The one place the page speaks at full volume: past text-display (52) to 88 on wide screens. */}
          <h1
            id="hero-title"
            className="mt-8 max-w-4xl font-display text-[44px]/[48px] font-semibold tracking-[-0.035em] text-balance sm:text-[64px]/[66px] lg:text-[88px]/[88px]"
          >
            Every part of an AI chat app.
          </h1>
          <p className="mt-6 max-w-xl text-title font-normal text-pretty text-muted-foreground md:text-heading md:font-normal">
            Threads, reasoning, tool calls, answer cards and dashboards, installed as source with the shadcn CLI.
          </p>
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <Button size="lg" nativeButton={false} render={<Link href="/docs/installation" />}>
              Get started
            </Button>
            <ChevronLink href="/components">Browse components</ChevronLink>
          </div>
          <InstallCommand className="mt-6" />
        </div>
      </div>
      <div className={`${COLUMN} mt-16 md:mt-20`}>
        <HeroChat />
      </div>
    </section>
  )
}
