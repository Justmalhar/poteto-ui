import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { CopyCommand } from "@/components/sections/cta-section-command"

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="coast relative isolate flex flex-col items-center overflow-clip px-5 text-center text-white">
      <div aria-hidden className="coast-scene">
        <div className="coast-gulls">
          {[0, 1, 2].map((i) => (
            <svg key={i} width="22" height="10" viewBox="0 0 22 10" fill="none">
              <path d="M1 2h5v2h3v2h4V4h3V2h5" stroke="currentColor" strokeWidth="2" />
            </svg>
          ))}
        </div>
        <div className="coast-sea">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `-${i * 0.43}s` }} />
          ))}
        </div>
      </div>
      <div className="landing-rise flex w-full max-w-5xl flex-col items-center">
        <h1 id="hero-title" className="font-display text-[clamp(2.1rem,6vw,5.75rem)]/[1.04] font-semibold tracking-[-0.048em]">
          The building blocks<br />of AI chat.
        </h1>
        <p className="mt-5 max-w-[31rem] text-title font-normal text-balance sm:text-[18px]/7">
          Open-source React components for chat, voice and agents. <Link href="/docs/installation" className="focus-ring rounded-xs underline decoration-white/50 underline-offset-4 hover:decoration-white">Install with shadcn</Link> and own the source.
        </p>
        <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 lg:flex-row">
          <Link href="/components" className="press focus-ring inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-white px-6 text-label font-medium text-black hover:bg-white/90">
            Browse components <ArrowRightIcon className="size-4" />
          </Link>
          <CopyCommand command={{ slug: "chat-starter" }} className="coast-command" />
        </div>
      </div>
    </section>
  )
}
