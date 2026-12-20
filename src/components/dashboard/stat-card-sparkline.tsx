import * as React from "react"
import { cn } from "@/lib/utils"

type SparklineProps = Omit<React.ComponentProps<"svg">, "children"> & {
  series: readonly number[]
  /** Any CSS colour. Defaults to the first chart hue. */
  color?: string
  /** Shade the area under the line. */
  area?: boolean
}

// Plain SVG rather than recharts: a trend this small has no axes or tooltip, and it
// paints at full size on the server with no resize observer.
function Sparkline({ series, color = "var(--chart-1)", area = true, className, ...props }: SparklineProps) {
  const id = React.useId().replace(/:/g, "")
  if (series.length < 2) return null
  const min = Math.min(...series)
  const span = Math.max(...series) - min || 1
  const points = series.map((v, i) => `${(i / (series.length - 1)) * 100},${30 - ((v - min) / span) * 28}`)
  const line = `M${points.join("L")}`
  return (
    <svg
      data-slot="sparkline"
      aria-hidden
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn("block h-8 w-full overflow-visible", className)}
      {...props}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${line}L100,32L0,32Z`} fill={`url(#${id})`} />
        </>
      )}
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export { Sparkline }
export type { SparklineProps }
