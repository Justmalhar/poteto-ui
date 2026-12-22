import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { DocsCodeBlock } from "./code-block"
import { ProviderIcon } from "@/components/ai/icons"
import { SITE_URL } from "@/app/_brand/site"
import { CopyPage } from "./copy-page"
import { highlight } from "./highlight"
import { PageJsonLd } from "./json-ld"
import { neighbours } from "./nav"
import { Toc, type TocEntry } from "./toc"

type Crumb = { title: string; href?: string }

// The eyebrow is a plain label, or a breadcrumb trail of the tier and category a page sits in.
export function DocsHeader({ eyebrow, title, lead, actions }: { eyebrow: string | Crumb[]; title: string; lead: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3">
      {typeof eyebrow === "string" ? (
        <p className="text-ui text-muted-foreground">{eyebrow}</p>
      ) : (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-ui text-muted-foreground">
            {eyebrow.map((crumb, index) => (
              <li key={crumb.title} className="flex items-center gap-1">
                {index > 0 && <ChevronRightIcon aria-hidden className="size-3.5 text-ink-3" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="focus-ring rounded-xs transition-colors duration-[160ms] hover:text-foreground">
                    {crumb.title}
                  </Link>
                ) : (
                  <span>{crumb.title}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h1 className="font-display text-[38px]/[44px] font-semibold tracking-[-0.04em]">{title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <CopyPage site={SITE_URL} claude={<ProviderIcon provider="claude" variant="mono" />} chatgpt={<ProviderIcon provider="openai" variant="mono" />} />
        </div>
      </div>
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
  return <code className="inline-block max-w-full rounded-xs bg-muted px-1.5 py-0.5 font-mono text-ui break-words text-foreground">{children}</code>
}

export async function Code({ code, lang = "tsx", label }: { code: string; lang?: string; label?: string }) {
  return <DocsCodeBlock html={await highlight(code, lang)} code={code} label={label} />
}

// Every guide ends with this, and it knows the address of the guide, so the structured data goes out here too.
export function PageNav({ href }: { href: string }) {
  const { previous, next } = neighbours(href)
  return (
    <nav aria-label="Previous and next" className="grid gap-3 sm:grid-cols-2">
      <PageJsonLd path={href} />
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

export function DocsTable({ head, rows, layout = "standard" }: {
  head: string[]
  rows: ReactNode[][]
  layout?: "standard" | "props"
}) {
  const props = layout === "props"
  const stack = props || head.length > 2
  return (
    <div className="@container/table overflow-hidden rounded-lg bg-card text-ui text-ink-76 shadow-ring [overflow-wrap:anywhere]">
      <table className={cn("w-full text-left", stack && "hidden @2xl/table:table", props && "table-fixed")}>
        {props && (
          <colgroup>
            <col className="w-[20%]" />
            <col className="w-[26%]" />
            <col className="w-[20%]" />
            <col />
          </colgroup>
        )}
        <thead className="bg-wash-faint text-foreground">
          <tr>
            {head.map((cell) => (
              <th scope="col" key={cell} className="h-9 px-3 font-medium @3xl/table:px-4">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells], index) => (
            <tr key={index} className="border-t border-border align-baseline hover:bg-wash-faint">
              <th scope="row" className={cn("px-3 py-3 text-left font-medium text-foreground @3xl/table:px-4", !props && "w-1/3 @2xl/table:w-1/4")}>
                {label}
              </th>
              {cells.map((cell, column) => (
                <td key={column} className="px-3 py-3 @3xl/table:px-4">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {stack && (
        <dl className="divide-y divide-border @2xl/table:hidden">
          {rows.map(([name, ...cells], index) => (
            <div key={index} className="space-y-2 p-4">
              <dt className="text-label text-foreground">{name}</dt>
              {cells.slice(0, -1).map((cell, column) => (
                <dd key={column} className="grid grid-cols-[4rem_1fr] gap-2">
                  <span>{head[column + 1]}</span>
                  <span>{cell}</span>
                </dd>
              ))}
              <dd>{cells.at(-1)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="focus-ring rounded-dot font-medium text-foreground underline decoration-rule underline-offset-4 transition-colors duration-[160ms] hover:decoration-foreground">
      {children}
    </Link>
  )
}
