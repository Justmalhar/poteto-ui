"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type LabelSwapProps<K extends string> = Omit<React.ComponentProps<"span">, "children"> & {
  /** Every label the control can show, by state. */
  labels: Record<K, React.ReactNode>
  /** The state whose label shows now. */
  value: NoInfer<K>
  /** "longest" reserves room for every label. "active" settles to the width of the current one. */
  fit?: "longest" | "active"
}

function LabelSwap<K extends string>({ labels, value, fit = "longest", className, style, ...props }: LabelSwapProps<K>) {
  const active = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number>()

  React.useLayoutEffect(() => {
    const label = active.current
    if (fit !== "active" || !label) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.ceil(entry.borderBoxSize[0].inlineSize)))
    observer.observe(label)
    return () => observer.disconnect()
  }, [fit, value])

  return (
    <span
      data-slot="label-swap"
      data-value={value}
      className={cn(
        "inline-grid items-center justify-items-center whitespace-nowrap",
        fit === "active" && "relative overflow-x-clip transition-[width] duration-[260ms] ease-fold motion-reduce:transition-none",
        className
      )}
      style={fit === "active" ? { width, ...style } : style}
      {...props}
    >
      {(Object.keys(labels) as K[]).map((key) => {
        const on = key === value
        return (
          <span
            key={key}
            ref={on ? active : undefined}
            aria-hidden={!on || undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex w-max items-center gap-1.5 transition-[opacity,visibility] motion-reduce:delay-0",
              on ? "delay-[60ms] duration-[160ms]" : "invisible opacity-0 duration-[100ms]",
              !on && fit === "active" && "absolute"
            )}
          >
            {labels[key]}
          </span>
        )
      })}
    </span>
  )
}

export { LabelSwap }
export type { LabelSwapProps }
