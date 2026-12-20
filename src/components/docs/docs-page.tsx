import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { DocsCodeBlock } from "./code-block"
import { highlight } from "./highlight"
import { neighbours } from "./nav"
import { Toc, type TocEntry } from "./toc"

export function DocsHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-ui text-muted-foreground">{eyebrow}</p>
      <h1 className="font-display text-[32px] leading-10 font-semibold tracking-[-0.016em]">{title}</h1>
      <p className="max-w-2xl text-prose text-muted-foreground">{lead}</p>
    </header>
  )
}

export function DocsSection({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("flex scroll-mt-20 flex-col gap-3", className)}>
      <h2 className="text-heading font-medium">{title}</h2>
      {children}
    </section>
  )
}

export function P({ children }: { children: ReactNode }) {
  return <p className="max-w-2xl text-prose text-muted-foreground">{children}</p>
}

export function InlineCode({ children }: { children: ReactNode }) {
  return <code className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-ui break-words text-foreground">{children}</code>
}

export async function Code({ code, lang = "tsx", label }: { code: string; lang?: string; label?: string }) {
  return <DocsCodeBlock html={await highlight(code, lang)} code={code} label={label} />
}

export function PageNav({ href }: { href: string }) {
  const { previous, next } = neighbours(href)
  return (
    <nav aria-label="Previous and next" className="grid gap-3 sm:grid-cols-2">
      {previous ? (
        <Link href={previous.href} className="focus-ring flex flex-col gap-1 rounded-lg bg-card p-5 shadow-ring transition-colors duration-[160ms] hover:bg-wash-faint">
          <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <ArrowLeftIcon aria-hidden className="size-3.5" />
            Previous
          </span>
          <span className="text-title font-medium">{previous.title}</span>
        </Link>
      ) : (
        <span aria-hidden className="hidden sm:block" />
      )}
      {next && (
        <Link href={next.href} className="focus-ring flex flex-col items-end gap-1 rounded-lg bg-card p-5 text-right shadow-ring transition-colors duration-[160ms] hover:bg-wash-faint">
          <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
            Next
            <ArrowRightIcon aria-hidden className="size-3.5" />
          </span>
          <span className="text-title font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  )
}

export function DocsArticle({ toc, children }: { toc: TocEntry[]; children: ReactNode }) {
  return (
    <div className="flex gap-12 pt-8">
      <article className="flex min-w-0 flex-1 flex-col gap-14">{children}</article>
      <Toc entries={toc} />
    </div>
  )
}

export function DocsTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg shadow-ring">
      <table className="w-full min-w-[520px] text-left text-ui">
        <thead className="bg-wash text-muted-foreground">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="h-9 px-4 font-medium whitespace-nowrap">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-border align-top">
              {row.map((cell, column) => (
                <td key={column} className={cn("px-4 py-2.5", column ? "font-normal text-muted-foreground" : "font-mono text-caption whitespace-nowrap")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-medium text-foreground underline decoration-rule underline-offset-4 transition-colors duration-[160ms] hover:decoration-foreground">
      {children}
    </Link>
  )
}
