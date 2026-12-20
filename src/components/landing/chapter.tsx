import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Reveal } from "./motion"

// The page column: 1200px of content, 20px gutters on phones and 32px from md.
export const COLUMN = "mx-auto w-full max-w-[1264px] px-5 md:px-8"

// Chapter headlines step past text-display (52) to 56 on wide screens; the hero alone goes larger.
// The shorthand sets size and line height together so wrapped lines never collide (AGENTS.md).
export const HEADLINE = "font-display text-[36px]/[40px] font-semibold tracking-[-0.03em] text-balance md:text-[56px]/[60px]"

type ChapterProps = {
  id: string
  eyebrow: ReactNode
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
  className?: string
}

// One idea per screen: a quiet eyebrow, a large centred headline, one muted sentence, then the product.
export function Chapter({ id, eyebrow, title, lead, children, className }: ChapterProps) {
  return (
    <section aria-labelledby={id} className={cn("mt-24 md:mt-40", className)}>
      <Reveal className={cn(COLUMN, "flex flex-col items-center text-center")}>
        <p className="flex items-center gap-2 text-label font-medium text-ink-64">{eyebrow}</p>
        <h2 id={id} className={cn(HEADLINE, "mt-3 max-w-3xl")}>
          {title}
        </h2>
        {lead && <p className="mt-5 max-w-xl text-title font-normal text-pretty text-muted-foreground md:text-heading md:font-normal">{lead}</p>}
      </Reveal>
      {children}
    </section>
  )
}

// The secondary call to action: plain ink text and a chevron, no fill.
export function ChevronLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-ring group inline-flex h-9 items-center gap-0.5 rounded-full px-2 text-label font-medium text-foreground",
        className
      )}
    >
      <span className="underline-offset-4 group-hover:underline">{children}</span>
      <ChevronRightIcon aria-hidden className="size-4 text-ink-3 transition-[translate] duration-[160ms] ease-out-soft group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  )
}
