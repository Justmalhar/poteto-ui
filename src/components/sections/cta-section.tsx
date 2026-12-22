import * as React from "react"
import { cn } from "@/lib/utils"
import { CopyCommand } from "@/components/sections/cta-section-command"
import { LEAD, SECTION_COLUMN, SectionActions, type SectionAction } from "@/components/sections/marketing-copy"

type CtaSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  primaryAction?: SectionAction | null
  secondaryAction?: SectionAction | null
  install?: string | { slug: string } | null
  note?: React.ReactNode
  variant?: "plain" | "slab" | "ink"
}

function CtaSection({
  title = "Give your team an assistant that shows its work.",
  description = "Start free, connect one source and have answers with citations before lunch.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "Talk to sales", href: "#" },
  install = null,
  note,
  variant = "plain",
  className,
  ...props
}: CtaSectionProps) {
  const id = React.useId()
  const framed = variant !== "plain"

  const body = (
    <div className="relative flex flex-col items-center text-center">
      <h2
        id={id}
        className="max-w-3xl font-display text-[36px]/[40px] font-semibold tracking-[-0.035em] text-balance @2xl:text-[56px]/[60px] @5xl:text-[72px]/[76px]"
      >
        {title}
      </h2>
      {description && <p className={cn(LEAD, "mt-6 max-w-lg text-balance")}>{description}</p>}
      <SectionActions primary={primaryAction} secondary={secondaryAction} className="mt-10" />
      {install && <CopyCommand command={install} className="mt-6" />}
      {note && <p className="mt-4 text-caption text-balance text-muted-foreground">{note}</p>}
    </div>
  )

  return (
    <section
      data-slot="cta-section"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", framed ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, framed ? "py-10 @3xl:py-16" : "py-20 @3xl:py-32")}>
        {framed ? (
          // The ink slab re-scopes every token to the dark set, so buttons, washes and text all invert together.
          <div className={cn("relative isolate overflow-hidden rounded-[36px] bg-card px-5 py-16 text-foreground @3xl:px-10 @3xl:py-24", variant === "ink" && "dark")}>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-60 bg-[radial-gradient(var(--color-rule)_1px,transparent_1px)] bg-size-[22px_22px] mask-radial-from-0% mask-radial-to-70% mask-radial-at-center"
            />
            {body}
          </div>
        ) : (
          body
        )}
      </div>
    </section>
  )
}

export { CtaSection }
export type { CtaSectionProps }
