import * as React from "react"
import { cn } from "@/lib/utils"

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

type NumberTickerProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  locale?: string
  format?: Intl.NumberFormatOptions
  stagger?: number
}

// clip-path, not overflow hidden, so the column keeps the baseline of its visible digit.
// ponytail: each wheel takes the short way to its new digit (9 to 0 spins back through 8..1); carry counting like bencho's rolling counter if odometer fidelity matters
function NumberTicker({ value, locale = "en-US", format, stagger = 40, className, ...props }: NumberTickerProps) {
  const text = new Intl.NumberFormat(locale, format).format(value)
  const chars = Array.from(text)
  return (
    <span
      data-slot="number-ticker"
      className={cn("relative inline-flex items-baseline tabular-nums", className)}
      {...props}
    >
      <span aria-hidden className="inline-flex [mask-image:linear-gradient(transparent,black_12%,black_88%,transparent)]">
        {chars.map((char, i) => {
          const place = chars.length - 1 - i
          const digit = DIGITS.indexOf(char)
          if (digit < 0) {
            return (
              <span key={`${place}-${char}`} className="inline-block h-[1lh]">
                {char}
              </span>
            )
          }
          return (
            <span key={`${place}-d`} className="inline-block h-[1lh] w-[1ch] [clip-path:inset(0)]">
              <span
                className="flex flex-col transition-transform duration-[420ms] ease-out-soft motion-reduce:transition-none"
                style={{ transform: `translateY(${-digit * 10}%)`, transitionDelay: `${place * stagger}ms` }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1lh] text-center">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

export { NumberTicker }
export type { NumberTickerProps }
