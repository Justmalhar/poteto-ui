"use client"

import * as React from "react"
import { NewspaperIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { InlineCitation } from "@/components/ai/inline-citation"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Favicon, type Source } from "@/components/ai/sources"
import { Suggestions, type Suggestion } from "@/components/ai/suggestions"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type NewsHeadline = {
  title: string
  /** One line, written by the assistant. */
  summary: string
  outlet: string
  /** A fixed display string, such as "2h ago" or "07:40 UTC". */
  time: string
  /** Numbered citation markers after the summary. */
  sources?: Source[]
  /** A short label such as "Developing" or a ticker. */
  tag?: string
}

type NewsChange = { kind: "new" | "updated" | "resolved"; text: string }

type NewsFigure = {
  label: string
  value: number
  change: number
  /** "points" for rates and yields, where the change is not a percent. */
  changeUnit?: "percent" | "points"
  format?: Intl.NumberFormatOptions
}

/** Mirrors a news_brief tool output. */
type NewsBriefData = {
  title: string
  source?: string
  /** An opening paragraph, used by single story deep dives. */
  lede?: string
  /** Market numbers shown as tiles above the headlines. */
  figures?: NewsFigure[]
  headlines: NewsHeadline[]
  changes?: NewsChange[]
  followUps?: Suggestion[]
}

type NewsBriefProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: NewsBriefData
    /** Heading over the headline list, such as "Coverage" on a deep dive. */
    listLabel?: string
    onFollowUp?: (value: string) => void
    actions?: React.ReactNode
  }

const CHANGE_BADGE: Record<NewsChange["kind"], { label: string; variant: "ok" | "warn" | "wash" }> = {
  new: { label: "New", variant: "ok" },
  updated: { label: "Updated", variant: "warn" },
  resolved: { label: "Resolved", variant: "wash" },
}

function OutletChip({ outlet }: { outlet: string }) {
  return (
    <span className="inline-flex h-5 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-wash pr-2 pl-0.5 text-meta font-medium text-foreground">
      <Favicon url={outlet} className="size-4 bg-card">
        {outlet.replace(/^the\s+/i, "").charAt(0)}
      </Favicon>
      <span className="truncate">{outlet}</span>
    </span>
  )
}

function NewsSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5 border-t border-border py-3 first:border-t-0 first:pt-1 last:pb-0">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="my-0.5 h-3.5 w-72 max-w-full rounded-full" />
          <div className="flex flex-col">
            <Skeleton className="my-[2.5px] h-3 w-full rounded-full" />
            <Skeleton className="my-[2.5px] h-3 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

function NewsBrief({ data, listLabel, onFollowUp, actions, state = "ready", ...props }: NewsBriefProps) {
  const headingId = React.useId()
  // Citation numbers run across the whole brief so each source keeps one number.
  let next = 1
  const starts = data?.headlines.map((h) => {
    const start = next
    next += h.sources?.length ?? 0
    return start
  })
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader icon={<NewspaperIcon />} title={data?.title ?? "News"} source={data?.source ?? "News"} />
      <AnswerCardBody skeleton={<NewsSkeleton />}>
        {data && (
          <>
            {data.figures && data.figures.length > 0 && (
              <dl className="grid grid-cols-2 gap-2 @md/answer-card:grid-cols-3">
                {data.figures.map((f) => (
                  <div key={f.label} className="flex min-w-0 flex-col gap-0.5 rounded-sm bg-wash-faint px-3 py-2.5 last:odd:col-span-2 @md/answer-card:last:odd:col-span-1">
                    <dt className="truncate text-caption font-medium text-muted-foreground">{f.label}</dt>
                    <dd className="flex flex-wrap items-baseline gap-x-2">
                      <NumberTicker value={f.value} format={f.format ?? { maximumFractionDigits: 2 }} className="text-title font-medium text-foreground" />
                      <AnswerCardDelta
                        value={f.change}
                        format={f.changeUnit === "points" ? (v) => `${v.toFixed(2)} pts` : undefined}
                        className="text-caption"
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {data.lede && <p className="text-label font-normal text-foreground">{data.lede}</p>}
            <section aria-labelledby={listLabel ? headingId : undefined} className="flex flex-col gap-1">
              {listLabel && (
                <h4 id={headingId} className="text-caption font-medium text-muted-foreground">
                  {listLabel}
                </h4>
              )}
              <ol className="flex flex-col">
                {data.headlines.map((h, i) => (
                  <li key={h.title} className="flex min-w-0 flex-col gap-1.5 border-t border-border py-3 first:border-t-0 first:pt-1 last:pb-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <OutletChip outlet={h.outlet} />
                      <span className="shrink-0 text-caption font-medium text-muted-foreground">{h.time}</span>
                      {h.tag && (
                        <Badge variant="wash" className="ml-auto h-5">
                          {h.tag}
                        </Badge>
                      )}
                    </div>
                    <h5 className="text-label font-medium text-foreground">{h.title}</h5>
                    <p className="text-ui font-normal text-muted-foreground">
                      {h.summary}
                      {h.sources?.map((s, k) => (
                        <InlineCitation key={s.url} index={(starts?.[i] ?? 1) + k} source={s} />
                      ))}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
            {data.changes && data.changes.length > 0 && (
              <section aria-label="What changed since yesterday" className="flex flex-col gap-2 rounded-md bg-wash-faint p-3">
                <h4 className="text-caption font-medium text-muted-foreground">What changed since yesterday</h4>
                <ul className="flex flex-col gap-2">
                  {data.changes.map((c) => (
                    <li key={c.text} className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-[-2.5px] flex w-[76px] shrink-0">
                        <Badge variant={CHANGE_BADGE[c.kind].variant} className={c.kind === "resolved" ? "bg-wash-firm" : undefined}>{CHANGE_BADGE[c.kind].label}</Badge>
                      </span>
                      <span className="min-w-0 text-ui font-medium text-foreground">{c.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {data.followUps && data.followUps.length > 0 && <Suggestions items={data.followUps} onSelect={onFollowUp} />}
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { NewsBrief }
export type { NewsBriefProps, NewsBriefData, NewsHeadline, NewsChange, NewsFigure }
