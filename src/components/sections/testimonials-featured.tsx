"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Byline, QuoteText, initials } from "@/components/sections/testimonials-quote"
import type { Testimonial } from "@/components/sections/testimonials-data"

const MAX_PICKS = 5

// Every quote sits in the same grid cell, so the block is as tall as its longest quote and never jumps on a switch.
function FeaturedQuote({ items, className }: { items: Testimonial[]; className?: string }) {
  const [active, setActive] = React.useState(0)
  const picks = items.slice(0, MAX_PICKS)

  return (
    <div className={cn("flex w-full max-w-4xl flex-col items-center gap-10", className)}>
      <div className="grid w-full" aria-live="polite">
        {picks.map((item, index) => {
          const on = index === active
          return (
            <figure
              key={item.name}
              aria-hidden={!on}
              className={cn(
                "col-start-1 row-start-1 flex flex-col items-center gap-8 text-center transition-[opacity,translate,visibility] duration-[420ms] ease-out-soft motion-reduce:translate-y-0 motion-reduce:transition-opacity motion-reduce:duration-[160ms]",
                on ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
              )}
            >
              <blockquote className="font-display text-[26px]/[34px] font-medium tracking-[-0.02em] text-balance text-ink-64 @3xl:text-[36px]/[46px]">
                <p>
                  {"\u201c"}
                  <QuoteText quote={item.quote} highlight={item.highlight} />
                  {"\u201d"}
                </p>
              </blockquote>
              <Byline item={item} size="lg" />
            </figure>
          )
        })}
      </div>

      {picks.length > 1 && (
        <div role="group" aria-label="Choose a quote" className="flex items-center gap-3">
          {picks.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-label={`${item.name}, ${item.role}`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "focus-ring press relative rounded-full transition-[opacity,scale] duration-[160ms] ease-out-soft after:absolute after:-inset-1.5 motion-reduce:transition-none",
                index === active ? "opacity-100" : "opacity-40 hover:opacity-80"
              )}
            >
              <Avatar>
                <AvatarFallback>{initials(item.name)}</AvatarFallback>
              </Avatar>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { FeaturedQuote }
