"use client"

import * as React from "react"
import { ChartColumnIcon, ChartLineIcon, ChartPieIcon, CheckIcon, CodeXmlIcon, PinIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Message } from "@/components/ai/message"
import { Suggestions } from "@/components/ai/suggestions"
import { ChartAnswer, type ChartAnswerKind } from "@/components/generative/chart-answer"
import { TableAnswer } from "@/components/generative/table-answer"
import type { AnswerCardStateProps } from "@/components/generative/answer-card"
import { AskAssumptions, AskFacts, AskSql } from "@/components/templates/ask-dashboard-basis"
import type { AskAnswer, AskStatus, AskTurn } from "@/components/templates/ask-dashboard-data"

/** Draws whichever shape the answer has, with one set of props for both. */
function AskAnswerView({ answer, ...props }: AnswerCardStateProps & { answer: AskAnswer; actions?: React.ReactNode; className?: string }) {
  return answer.kind === "chart" ? <ChartAnswer data={answer.data} {...props} /> : <TableAnswer data={answer.data} {...props} />
}

const HEAD: Record<Exclude<AskStatus, "ready">, { icon: Status; title: string }> = {
  writing: { icon: "running", title: "Writing the query" },
  running: { icon: "running", title: "Running the query" },
  review: { icon: "waiting", title: "Ready to run" },
  empty: { icon: "warning", title: "No rows matched" },
  denied: { icon: "warning", title: "You do not have access to this data" },
  failed: { icon: "failed", title: "The query did not finish" },
  stopped: { icon: "cancelled", title: "You stopped it" },
}

const KINDS: { value: ChartAnswerKind; label: string; icon: typeof ChartLineIcon }[] = [
  { value: "line", label: "Line chart", icon: ChartLineIcon },
  { value: "bar", label: "Bar chart", icon: ChartColumnIcon },
  { value: "donut", label: "Donut chart", icon: ChartPieIcon },
]

type AskTurnActions = {
  onRunQuery?: (id: string, sql: string) => void
  onCorrect?: (id: string, assumption: string, value: string) => void
  onFix?: (id: string, fix: string) => void
  onKindChange?: (id: string, kind: ChartAnswerKind) => void
  onPin?: (id: string) => void
}

type AskTurnViewProps = AskTurnActions & {
  turn: AskTurn
  /** The newest turn is the only one that offers follow ups. */
  last?: boolean
  onAsk?: (question: string) => void
  onShowPinned: (id: string) => void
}

function AskTurnView({ turn, last, onAsk, onRunQuery, onCorrect, onFix, onKindChange, onPin, onShowPinned }: AskTurnViewProps) {
  const sqlId = React.useId()
  const [open, setOpen] = React.useState(turn.status === "review")
  const busy = turn.status === "writing" || turn.status === "running"
  const { query, answer, assumptions = [] } = turn
  const head = turn.status === "ready" ? null : { ...HEAD[turn.status], ...(turn.heading && { title: turn.heading }) }

  const sql = query && <AskSql id={sqlId} open={open} sql={query.sql} busy={busy} onRun={onRunQuery && ((next) => onRunQuery(turn.id, next))} />
  const queryButton = query && (
    <Button variant="ghost" size="sm" aria-expanded={open} aria-controls={sqlId} onClick={() => setOpen((value) => !value)}>
      <CodeXmlIcon aria-hidden data-icon="inline-start" />
      Query
    </Button>
  )
  const corrections = <AskAssumptions items={assumptions} disabled={busy} onChange={onCorrect && ((assumption, value) => onCorrect(turn.id, assumption, value))} />

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Message role="user" animate={false}>
        {turn.question}
      </Message>
      <Message role="assistant">
        <div className="flex min-w-0 flex-col gap-3 text-ui font-medium">
          {head && (
            <section aria-label={head.title} aria-busy={busy || undefined} className="flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
              <div className="flex items-start gap-2.5">
                <StatusIcon aria-hidden status={head.icon} className="mt-px size-4 shrink-0" />
                <div role="status" className="min-w-0 flex-1">
                  <p className="text-label font-medium">{head.title}</p>
                  {turn.note && <p className="mt-1 text-ui font-normal text-pretty text-muted-foreground">{turn.note}</p>}
                </div>
              </div>
              {!answer && query && <AskFacts query={query} />}
              {!answer && !busy && corrections}
              {(turn.fixes?.length || (!answer && query)) && (
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  {turn.fixes?.map((fix, i) => (
                    <Button key={fix.id} variant={i === 0 ? "default" : "secondary"} size="sm" disabled={!onFix} onClick={() => onFix?.(turn.id, fix.id)}>
                      {fix.label}
                    </Button>
                  ))}
                  {!answer && queryButton}
                  {!answer && sql}
                </div>
              )}
            </section>
          )}
          {answer && (
            <AskAnswerView
              answer={answer}
              className={busy ? "opacity-50 transition-opacity duration-[220ms] motion-reduce:transition-none" : "transition-opacity duration-[220ms] motion-reduce:transition-none"}
              actions={
                <>
                  <div className="order-first flex min-w-0 basis-full flex-col gap-3 pb-1.5">
                    {query && <AskFacts query={query} />}
                    {corrections}
                  </div>
                  {onPin && (
                    <Button variant={turn.pin === "pinned" ? "secondary" : "default"} size="sm" className="order-first" focusableWhenDisabled disabled={busy} loading={turn.pin === "saving"} onClick={() => (turn.pin === "pinned" ? onShowPinned(turn.id) : onPin(turn.id))}>
                      {turn.pin === "pinned" ? <CheckIcon aria-hidden data-icon="inline-start" /> : <PinIcon aria-hidden data-icon="inline-start" />}
                      {turn.pin === "pinned" ? "On the dashboard" : "Pin to dashboard"}
                    </Button>
                  )}
                  {queryButton}
                  {answer.kind === "chart" && onKindChange && (
                    <ToggleGroup size="sm" aria-label="Chart type" value={[answer.data.kind]} disabled={busy} onValueChange={(value: string[]) => value[0] && onKindChange(turn.id, value[0] as ChartAnswerKind)} className="ms-auto">
                      {KINDS.filter((kind) => kind.value !== "donut" || (answer.data.series.length === 1 && answer.data.rows.length <= 5)).map(({ value, label, icon: Icon }) => (
                        <ToggleGroupItem key={value} value={value} aria-label={label} className="px-2">
                          <Icon aria-hidden />
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                  {sql}
                </>
              }
            />
          )}
          {last && !busy && onAsk && turn.followUps && turn.followUps.length > 0 && <Suggestions items={turn.followUps} onSelect={onAsk} />}
        </div>
      </Message>
    </div>
  )
}

export { AskAnswerView, AskTurnView }
export type { AskTurnActions }
