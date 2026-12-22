import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { HeroChat } from "@/components/sections/hero-section-chat"
import { WaitlistForm, type WaitlistFormProps } from "@/components/sections/hero-section-waitlist"
import { DISPLAY, LEAD, SECTION_COLUMN, SectionActions, type SectionAction } from "@/components/sections/marketing-copy"

type HeroAnnouncement = { label: string; href?: string; badge?: string }

type HeroSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  layout?: "centered" | "split" | "minimal"
  announcement?: HeroAnnouncement | null
  title?: React.ReactNode
  description?: React.ReactNode
  primaryAction?: SectionAction | null
  secondaryAction?: SectionAction | null
  waitlist?: boolean | WaitlistFormProps
  note?: React.ReactNode
  media?: React.ReactNode
  dots?: boolean
}

function Announcement({ label, href = "#", badge }: HeroAnnouncement) {
  return (
    <a
      href={href}
      className="focus-ring press group flex h-8 max-w-full items-center gap-2 rounded-full bg-card pr-2.5 pl-1 text-ui font-medium shadow-ring transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash"
    >
      {badge ? (
        <span className="flex h-6 shrink-0 items-center rounded-full bg-primary px-2 text-meta font-medium text-primary-foreground">{badge}</span>
      ) : (
        <span aria-hidden className="w-2" />
      )}
      <span className="truncate text-ink-64 transition-colors duration-[160ms] group-hover:text-foreground">{label}</span>
      <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
    </a>
  )
}

function HeroSection({
  layout = "centered",
  announcement = { badge: "New", label: "Poteto now runs tools you approve", href: "#" },
  title = "An assistant that shows its work.",
  description = "Poteto reads your docs, runs only the tools you allow and answers with sources you can check.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "Watch the demo", href: "#" },
  waitlist = false,
  note,
  media,
  dots = layout !== "minimal",
  className,
  ...props
}: HeroSectionProps) {
  const id = React.useId()
  const product = media === undefined ? (layout === "minimal" ? null : <HeroChat />) : media
  const centered = layout === "centered"
  const minimal = layout === "minimal"

  const calls = waitlist ? (
    <WaitlistForm {...(typeof waitlist === "object" ? waitlist : {})} className={cn(!centered && "items-start text-left")} />
  ) : (
    <SectionActions primary={primaryAction} secondary={secondaryAction} className={cn(!centered && "@md:items-center @md:justify-start items-start")} />
  )

  const copy = (
    <div className={cn("flex w-full flex-col", centered ? "items-center text-center" : "items-start text-left")}>
      {announcement && <Announcement {...announcement} />}
      <h1
        id={id}
        className={cn(
          DISPLAY,
          announcement && "mt-8",
          centered ? "max-w-4xl" : "max-w-3xl",
          minimal && "@5xl:text-[96px]/[94px] @5xl:tracking-[-0.045em]"
        )}
      >
        {title}
      </h1>
      {minimal ? (
        <div className="mt-10 flex w-full flex-col gap-8 pt-8 shadow-[0_-1px_0_var(--border)] @2xl:flex-row @2xl:items-end @2xl:justify-between">
          {description && <p className={cn(LEAD, "max-w-lg")}>{description}</p>}
          <div className="shrink-0">{calls}</div>
        </div>
      ) : (
        <>
          {description && <p className={cn(LEAD, "mt-6", centered ? "max-w-xl text-balance" : "max-w-lg")}>{description}</p>}
          <div className={cn("mt-10 flex w-full flex-col gap-4", centered ? "items-center" : "items-start")}>{calls}</div>
        </>
      )}
      {note && <p className="mt-4 text-caption text-muted-foreground">{note}</p>}
    </div>
  )

  return (
    <section data-slot="hero-section" aria-labelledby={id} className={cn("@container relative isolate w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      {dots && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(var(--color-rule)_1px,transparent_1px)] bg-size-[22px_22px] mask-b-from-10% mask-radial-from-40% mask-radial-at-top"
        />
      )}
      {layout === "split" ? (
        <div className={cn(SECTION_COLUMN, "grid items-center gap-12 py-16 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @2xl:gap-10 @3xl:py-24 @5xl:gap-16")}>
          {copy}
          {product && <div className="min-w-0 rounded-[36px] bg-stage p-2 @3xl:p-6">{product}</div>}
        </div>
      ) : (
        <div className={cn(SECTION_COLUMN, minimal ? "py-20 @3xl:py-32" : "pt-16 pb-16 @3xl:pt-28 @3xl:pb-24")}>
          {copy}
          {product && (
            <div className="mt-14 rounded-[36px] bg-stage p-2 @3xl:mt-20 @3xl:px-10 @3xl:py-12">
              <div className="mx-auto w-full max-w-[880px]">{product}</div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export { HeroSection, Announcement }
export type { HeroSectionProps, HeroAnnouncement }
