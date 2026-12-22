import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type SectionHeadProps = { id: string; title: string; children: ReactNode; link?: { href: string; label: string }; className?: string }

export function SectionHead({ id, title, children, link, className }: SectionHeadProps) {
  return (
    <div className={cn("flex flex-col items-start gap-4", className)}>
      <h2 id={id} className="max-w-[16ch] font-display text-[clamp(2.25rem,5vw,4rem)]/[1.03] font-semibold tracking-[-0.045em] text-balance">{title}</h2>
      <p className="max-w-[30rem] text-title/7 font-normal text-pretty text-muted-foreground sm:text-[18px]/7">{children}</p>
      {link && (
        <Link href={link.href} className="press focus-ring mt-1 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-label font-medium text-primary-foreground hover:bg-primary/85">
          {link.label} <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  )
}
