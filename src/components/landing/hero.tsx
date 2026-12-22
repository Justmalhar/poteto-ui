import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import coast from "@/app/(landing)/coast.webp"
import coastNight from "@/app/(landing)/coast-night.webp"
import { CopyCommand } from "@/components/sections/cta-section-command"

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="coast relative isolate flex flex-col items-center overflow-clip px-5 text-center text-white">
      {/* The artwork is a CSS background, which browsers find late and fetch at low priority. */}
      <link rel="preload" as="image" type="image/webp" href={coast.src} media="(prefers-color-scheme: light)" fetchPriority="high" />
      <link rel="preload" as="image" type="image/webp" href={coastNight.src} media="(prefers-color-scheme: dark)" fetchPriority="high" />
      <div aria-hidden className="coast-scene">
        <div className="coast-gulls">
          {[0, 1, 2].map((i) => (
            <svg key={i} width="22" height="10" viewBox="0 0 22 10" fill="none">
              <path d="M1 2h5v2h3v2h4V4h3V2h5" stroke="currentColor" strokeWidth="2" />
            </svg>
          ))}
        </div>
        <div className="coast-art">
          <svg viewBox="0 0 960 400" className="size-full">
            <defs>
              <radialGradient id="screen-light" cx="0%" cy="100%" r="95%">
                <stop stopColor="#ce8778" />
                <stop offset="0.55" stopColor="#655491" />
                <stop offset="1" stopColor="#233e99" />
              </radialGradient>
            </defs>
            <g className="coast-blink">
              <rect x="724" y="318" width="20" height="17" rx="4" />
              <path d="M726 327h4m8 0h4" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </g>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                className="coast-note"
                style={{ animationDelay: `-${i * 1.45}s` }}
                d="M788 308v-4h4v-9h2v2h3v3h-3v7h-2v1z"
                fill="currentColor"
              />
            ))}
            <g className="coast-boat">
              <g className="coast-bob">
                <path d="M640 342h19m2 0h5m-21 2h9" stroke="#bef7ff" />
                <path d="M639 338h18l-3 4h-11z" fill="#123880" />
                <path d="M640 338h16v2h-14z" fill="#ff944c" />
                <path d="M648 320v18" stroke="#205092" />
                <path d="M647 322v15h-9z" fill="#fffbe8" />
                <path d="M649 325v12h6z" fill="#ffe099" />
              </g>
            </g>
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} className="coast-spark" d="M-2 0h4M0-2v4"
                transform={`translate(${434 + (i * 37) % 178} ${322 + (i * 23) % 26})`}
                style={{ animationDelay: `-${i * 0.43}s` }} stroke="white" />
            ))}
            {[[60, 344], [182, 371], [374, 381], [492, 362], [559, 377], [626, 345], [705, 384], [805, 334], [846, 362], [912, 340]].map(([x, y], i) => (
              <circle key={x} className="coast-firefly" cx={x} cy={y} r="1.6"
                style={{ animationDelay: `-${i * 1.73}s` }} />
            ))}
          </svg>
          <div className="coast-meteor" />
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
