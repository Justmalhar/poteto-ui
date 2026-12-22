import * as React from "react"
import { cn } from "@/lib/utils"
import { NumberTicker } from "@/components/ai/number-ticker"
import { EYEBROW, SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type Stat = {
  value: number
  label: string
  format?: Intl.NumberFormatOptions
  prefix?: string
  suffix?: string
  detail?: string
}

type StatsSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  stats?: Stat[]
  layout?: "inline" | "panel"
  surface?: "background" | "stage"
}

const STATS: Stat[] = [
  { value: 2_400_000_000, format: { notation: "compact", maximumFractionDigits: 1 }, label: "Tokens answered every day" },
  { value: 0.9998, format: { style: "percent", maximumFractionDigits: 2 }, label: "Uptime over the last year" },
  { value: 180, suffix: "ms", label: "Median time to first token" },
  { value: 41, label: "Languages read and written" },
]

const COLS: Record<number, string> = {
  1: "",
  2: "grid-cols-2",
  3: "grid-cols-1 @xl:grid-cols-3",
  4: "grid-cols-2 @3xl:grid-cols-4",
}

// The ticker renders its final value on the server, so the first paint is already true and nothing counts up from zero.
// Inter's tabular figures keep the wheels tight; past text-figure because here the numbers are the content.
function Figure({ stat, className }: { stat: Stat; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline font-medium tracking-[-0.03em]", className)}>
      {stat.prefix && <span>{stat.prefix}</span>}
      <NumberTicker value={stat.value} format={stat.format} />
      {stat.suffix && <span className="ms-0.5 text-[0.5em] leading-none tracking-normal text-muted-foreground">{stat.suffix}</span>}
    </span>
  )
}

function StatsSection({
  eyebrow,
  title,
  description,
  stats = STATS,
  layout = "inline",
  surface = "background",
  className,
  ...props
}: StatsSectionProps) {
  const id = React.useId()
  const cols = COLS[Math.min(stats.length, 4)]

  return (
    <section
      data-slot="stats-section"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", surface === "stage" ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        {layout === "panel" ? (
          <>
            <SectionIntro
              id={id}
              eyebrow={eyebrow ?? "Built for production"}
              title={title ?? "Fast, steady and everywhere."}
              description={description}
            />
            <dl className={cn("mt-12 grid w-full gap-px overflow-hidden rounded-lg bg-track", cols)}>
              {stats.map((stat) => (
                <div key={stat.label} className="flex min-w-0 flex-col gap-2 bg-card p-4 @md:p-6 @3xl:p-8">
                  <dt className="order-2 text-ui font-normal text-pretty text-muted-foreground">
                    {stat.label}
                    {stat.detail && <span className="mt-1 block text-caption">{stat.detail}</span>}
                  </dt>
                  <dd className="order-1">
                    <Figure stat={stat} className="text-[24px]/[28px] @xs:text-[28px]/[32px] @md:text-[36px]/[40px] @3xl:text-[48px]/[52px]" />
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <>
            <h2 id={id} className={EYEBROW}>
              {title ?? "Poteto by the numbers"}
            </h2>
            {description && <p className="mt-3 max-w-md text-center text-ui text-muted-foreground">{description}</p>}
            <dl className={cn("mt-10 grid w-full gap-x-4 gap-y-12 @3xl:mt-14 @3xl:gap-x-6", cols)}>
              {stats.map((stat) => (
                <div key={stat.label} className="flex min-w-0 flex-col items-center gap-2 text-center">
                  <dt className="order-2 text-label font-normal text-pretty text-muted-foreground @3xl:text-title @3xl:font-normal">
                    {stat.label}
                    {stat.detail && <span className="mt-1 block text-caption">{stat.detail}</span>}
                  </dt>
                  <dd className="order-1">
                    <Figure stat={stat} className="text-[28px]/[32px] @xs:text-[36px]/[40px] @md:text-[44px]/[48px] @3xl:text-[64px]/[68px]" />
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </section>
  )
}

export { StatsSection, STATS }
export type { StatsSectionProps, Stat }
