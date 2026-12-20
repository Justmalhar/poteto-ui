import Link from "next/link"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { COLUMN, ChevronLink } from "./chapter"
import { InstallCommand } from "./install-command"
import { Reveal } from "./motion"

export function ClosingCta() {
  return (
    <section aria-labelledby="start" className="mt-24 md:mt-40">
      <Reveal className={cn(COLUMN, "flex flex-col items-center text-center")}>
        {/* Matches the hero's top step so the page closes at the volume it opened with. */}
        <h2 id="start" className="max-w-3xl font-display text-[40px]/[44px] font-semibold tracking-[-0.035em] text-balance md:text-[72px]/[76px]">
          Start with one component.
        </h2>
        <p className="mt-6 max-w-lg text-title font-normal text-pretty text-muted-foreground md:text-heading md:font-normal">
          Add the registry, install the parts you need and keep the source.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
          <Button size="lg" nativeButton={false} render={<Link href="/docs/installation" />}>
            Get started
          </Button>
          <ChevronLink href="/components">Browse components</ChevronLink>
        </div>
        <InstallCommand className="mt-6" />
      </Reveal>
    </section>
  )
}
