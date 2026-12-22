"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import * as RechartsPrimitive from "recharts"
import type { TooltipValueType } from "recharts"

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const

const INITIAL_DIMENSION = { width: 320, height: 200 } as const

const MONO = {
  "--chart-1": "var(--foreground)",
  "--chart-2": "color-mix(in srgb, var(--foreground) 76%, var(--card))",
  "--chart-3": "color-mix(in srgb, var(--foreground) 54%, var(--card))",
  "--chart-4": "color-mix(in srgb, var(--foreground) 36%, var(--card))",
  "--chart-5": "color-mix(in srgb, var(--foreground) 22%, var(--card))",
} as React.CSSProperties
type TooltipNameType = number | string

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

type ChartContextProps = {
  config: ChartConfig
  active: string | null
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  mono = false,
  style,
  onPointerOver,
  onPointerLeave,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  /** Swap the chart-1..5 hues for ink strengths, strongest first. */
  mono?: boolean
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"]
  initialDimension?: {
    width: number
    height: number
  }
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`
  const [active, setActive] = React.useState<string | null>(null)

  // Marks carry fill="var(--color-<key>)", so one delegated listener can tell
  // which series is under the pointer without wiring every Bar, Line or Cell.
  // Gradient fills point at url(#id) instead, so those marks get tagged with
  // the series of their gradient's stops for the dimming rules to match.
  const handlePointerOver = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerOver?.(event)
    if (event.defaultPrevented) return
    event.currentTarget
      .querySelectorAll('[fill^="url(#"]:not([data-series]),[stroke^="url(#"]:not([data-series])')
      .forEach((mark) => {
        const key = seriesOf(mark)
        if (key) mark.setAttribute("data-series", key)
      })
    const target = event.target as Element
    const legendKey = target.closest?.("[data-legend-key]")?.getAttribute("data-legend-key")
    const key = legendKey ?? seriesOf(target)
    setActive(key && Object.hasOwn(config, key) ? key : null)
  }

  return (
    <ChartContext.Provider value={{ config, active }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        data-active={active ?? undefined}
        data-mono={mono || undefined}
        role={props["aria-label"] || props["aria-labelledby"] ? "region" : undefined}
        onPointerOver={handlePointerOver}
        onPointerLeave={(event) => {
          onPointerLeave?.(event)
          setActive(null)
        }}
        style={mono ? { ...MONO, ...style } : style}
        className={cn(
          "flex min-w-0 aspect-video justify-center text-caption [&_.recharts-cartesian-axis-tick-label_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-track [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-wash [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {/* Recharts calls Math.random as it sets up. Next refuses that in a prerender unless a Suspense boundary holds it. */}
        <React.Suspense>
          <RechartsPrimitive.ResponsiveContainer
            initialDimension={initialDimension}
          >
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        </React.Suspense>
      </div>
    </ChartContext.Provider>
  )
}

function seriesOf(mark: Element) {
  const paint = `${mark.getAttribute("fill") ?? ""} ${mark.getAttribute("stroke") ?? ""}`
  const gradient = paint.match(/url\(#([^)]+)\)/)?.[1]
  const source = gradient
    ? mark.ownerDocument.getElementById(gradient)?.querySelector("stop")?.getAttribute("stop-color") ?? ""
    : paint
  return source.match(/var\(--color-([\w-]+)\)/)?.[1] ?? null
}

// Escape every character that could have meaning inside a CSS string.
function cssString(value: string) {
  return `"${value.replace(/[^a-zA-Z0-9_-]/gu, (character) =>
    `\\${character.codePointAt(0)!.toString(16)} `
  )}"`
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const root = `[data-chart=${cssString(id)}]`
  const marks = `[fill^="var(--color-"],[stroke^="var(--color-"],[data-series]`
  const activeRules = Object.keys(config).map((key) => {
    const paint = cssString(`var(--color-${key})`)
    const series = cssString(key)
    return `${root}[data-active=${series}] :is([fill=${paint}],[stroke=${paint}],[data-series=${series}]) { opacity: 1; }`
  })

  const palettes = Object.entries(THEMES).map(([theme, prefix]) => {
    const declarations = Object.entries(config).flatMap(([key, item]) => {
      const color = item.theme?.[theme as keyof typeof THEMES] ?? item.color
      // A paint value must stay inside its custom property declaration.
      if (!color || /[;{}<>\\]|\/\*|\*\//.test(color)) return []
      const property = cssString(key).slice(1, -1)
      return `--color-${property}: ${color};`
    })
    return declarations.length ? `${prefix} ${root} { ${declarations.join(" ")} }` : ""
  })

  return (
    <style>
      {`
        @media (prefers-reduced-motion: no-preference) {
          ${root} :is(${marks}) { transition: opacity 160ms ease; }
        }
        ${root}[data-active] :is(${marks}) { opacity: 0.22; }
        ${activeRules.join("\n")}
        ${palettes.join("\n")}
      `}
    </style>
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip
const chartNumberFormat = new Intl.NumberFormat("en-US")

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
  } & Omit<
    RechartsPrimitive.DefaultTooltipContentProps<
      TooltipValueType,
      TooltipNameType
    >,
    "accessibilityLayer"
  >) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string"
        ? (config[label]?.label ?? label)
        : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cn("font-medium", labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return <div className={cn("font-medium", labelClassName)}>{value}</div>
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey,
  ])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      className={cn(
        "grid [--card:var(--popover)] min-w-36 items-start gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float",
        className
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color ?? item.payload?.fill ?? item.color

            return (
              <div
                key={index}
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center"
                )}
              >
                {formatter && item.value !== undefined && item.name != null ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn(
                            "shrink-0 rounded-dot border-(--color-border) bg-(--color-bg)",
                            {
                              "size-2": indicator === "dot",
                              "w-1": indicator === "line",
                              "w-0 border-[1.5px] border-dashed bg-transparent":
                                indicator === "dashed",
                              "my-0.5": nestLabel && indicator === "dashed",
                            }
                          )}
                          style={
                            {
                              "--color-bg": indicatorColor,
                              "--color-border": indicatorColor,
                            } as React.CSSProperties
                          }
                        />
                      )
                    )}
                    <div
                      className={cn(
                        "flex flex-1 justify-between gap-4 leading-none",
                        nestLabel ? "items-end" : "items-center"
                      )}
                    >
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">
                          {itemConfig?.label ?? item.name}
                        </span>
                      </div>
                      {item.value != null && (
                        <span className="font-medium text-foreground tabular-nums">
                          {typeof item.value === "number"
                            ? chartNumberFormat.format(item.value)
                            : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

// Recharts measures the legend only when it mounts, so a new chart width needs a new legend to reserve the right height.
function ChartLegend(props: React.ComponentProps<typeof RechartsPrimitive.Legend>) {
  return <RechartsPrimitive.Legend key={RechartsPrimitive.useChartWidth()} {...props} />
}

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean
  nameKey?: string
} & RechartsPrimitive.DefaultLegendContentProps) {
  const { config, active } = useChart()
  const order = Object.keys(config)

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-caption",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className
      )}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)
          const seriesKey = Object.keys(config).find((k) => config[k] === itemConfig)
          return { item, itemConfig, seriesKey }
        })
        // Recharts sorts legend items by name; keep the order the config gives.
        .sort((a, b) => order.indexOf(a.seriesKey ?? "") - order.indexOf(b.seriesKey ?? ""))
        .map(({ item, itemConfig, seriesKey }, index) => {

          return (
            <div
              key={index}
              data-legend-key={seriesKey}
              data-dim={(active !== null && active !== seriesKey) || undefined}
              className="flex cursor-default items-center gap-1.5 text-muted-foreground transition-opacity duration-[160ms] motion-reduce:transition-none data-dim:opacity-22 [&>svg]:size-3 [&>svg]:text-ink-3"
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className="size-2 shrink-0 rounded-dot"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label ?? item.value}
            </div>
          )
        })}
    </div>
  )
}

function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload =
    "payload" in payload &&
    typeof payload.payload === "object" &&
    payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === "string"
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string
  }

  if (Object.hasOwn(config, configLabelKey)) return config[configLabelKey]
  if (Object.hasOwn(config, key)) return config[key]
}

/** Pass as `shape` to each Bar in a BarStack. It leaves a 2px gap under every part but the lowest, less under thin parts so they stay visible. BarStack rounds the ends. */
function ChartStackSegment({ x, y, width, height, value, fill, fillOpacity, className }: RechartsPrimitive.BarShapeProps) {
  if (!height) return null
  const gap = Array.isArray(value) && value[0] > 0 ? Math.min(2, height / 3) : 0
  return <rect x={x} y={y} width={width} height={height - gap} fill={fill} fillOpacity={fillOpacity} className={className} />
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStackSegment,
  ChartStyle,
}
