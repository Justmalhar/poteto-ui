import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { PotetoMark } from "@/components/docs/logo"
import { CopyCommand } from "@/components/sections/cta-section-command"

export function ClosingCta() {
  return (
    <section aria-labelledby="start" className="mx-auto mt-24 flex max-w-2xl flex-col items-center px-5 text-center md:mt-32">
      <PotetoMark className="size-14 text-signal" />
      <h2 id="start" className="mt-5 font-display text-[36px]/10 font-semibold tracking-[-0.045em] sm:text-display">Start with a composer.</h2>
      <p className="mt-4 text-prose font-normal text-muted-foreground">Add the Poteto registry to your shadcn project, then run this command.</p>
      <CopyCommand command={{ slug: "composer" }} className="mt-6" />
      <Link href="/docs/installation" className="focus-ring mt-5 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-label font-medium text-signal hover:underline">
        Installation guide <ArrowRightIcon className="size-4" />
      </Link>
    </section>
  )
}
