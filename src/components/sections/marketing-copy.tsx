import type * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type SectionAction = {
  label: string
  href?: string
  onClick?: () => void
}

// The page column every marketing section shares: 1200 of content, 20 gutters, 32 once the section is wide.
const SECTION_COLUMN = "mx-auto w-full max-w-[1264px] px-5 @3xl:px-8"
const SECTION_PAD = "py-16 @3xl:py-24"

// Sizes step by container width, past text-display, so a section in a side panel never shouts. The shorthand pins line height per step.
const DISPLAY = "font-display text-[40px]/[44px] font-semibold tracking-[-0.035em] text-balance @2xl:text-[60px]/[62px] @5xl:text-[80px]/[80px]"
const HEADLINE = "font-display text-[32px]/[36px] font-semibold tracking-[-0.03em] text-balance @2xl:text-[48px]/[52px]"
const LEAD = "text-title font-normal text-pretty text-muted-foreground @2xl:text-heading @2xl:font-normal"
const EYEBROW = "text-label font-medium text-ink-64"

type SectionIntroProps = {
  id?: string
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  align?: "center" | "start"
  className?: string
}

function SectionIntro({ id, eyebrow, title, description, align = "center", className }: SectionIntroProps) {
  return (
    <div className={cn("flex flex-col", align === "center" ? "items-center text-center" : "items-start text-left", className)}>
      {eyebrow && <p className={EYEBROW}>{eyebrow}</p>}
      <h2 id={id} className={cn(HEADLINE, "max-w-3xl", eyebrow && "mt-3")}>
        {title}
      </h2>
      {description && <p className={cn(LEAD, "mt-5 max-w-xl", align === "center" && "text-balance")}>{description}</p>}
    </div>
  )
}

function ActionLink({ action, className }: { action: SectionAction; className?: string }) {
  return (
    <a
      href={action.href ?? "#"}
      onClick={action.onClick}
      className={cn("focus-ring group inline-flex h-9 items-center gap-0.5 rounded-full px-2 text-label font-medium whitespace-nowrap text-foreground", className)}
    >
      <span className="underline-offset-4 group-hover:underline">{action.label}</span>
      <ChevronRightIcon
        aria-hidden
        className="size-4 text-ink-3 transition-[translate] duration-[160ms] ease-out-soft group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </a>
  )
}

// One ink pill and one quiet chevron link: the pair every hero and closing section ends on.
function SectionActions({
  primary,
  secondary,
  className,
}: {
  primary?: SectionAction | null
  secondary?: SectionAction | null
  className?: string
}) {
  if (!primary && !secondary) return null
  return (
    <div className={cn("flex flex-col items-center gap-3 @md:flex-row @md:gap-7", className)}>
      {primary && (
        <Button size="lg" nativeButton={false} render={<a href={primary.href ?? "#"} onClick={primary.onClick} />}>
          {primary.label}
        </Button>
      )}
      {/* The link's own padding hangs outside the column, so its label lines up with the pill above it. */}
      {secondary && <ActionLink action={secondary} className="-mx-2" />}
    </div>
  )
}

export { SectionIntro, SectionActions, ActionLink, SECTION_COLUMN, SECTION_PAD, DISPLAY, HEADLINE, LEAD, EYEBROW }
export type { SectionAction, SectionIntroProps }
