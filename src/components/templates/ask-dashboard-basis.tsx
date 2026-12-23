"use client"

import * as React from "react"
import { CalendarRangeIcon, ChevronDownIcon, DatabaseIcon, PencilIcon, RowsIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { CodeBlock } from "@/components/ai/code-block"
import type { AskAssumption, AskQuery } from "@/components/templates/ask-dashboard-data"

const count = new Intl.NumberFormat("en-US")

function rowsText({ rows, matched }: AskQuery) {
  if (rows === undefined) return null
  if (matched !== undefined && matched > rows) return `First ${count.format(rows)} of ${count.format(matched)} rows`
  return `${count.format(rows)} ${rows === 1 ? "row" : "rows"}`
}

/** The time range, the source and the row count, always in view beside the answer. */
function AskFacts({ query }: { query: AskQuery }) {
  const rows = rowsText(query)
  const facts = [
    { icon: CalendarRangeIcon, label: "Time range", text: query.range },
    { icon: RowsIcon, label: "Rows", text: [rows, query.read].filter(Boolean).join(", ") },
    { icon: DatabaseIcon, label: "Source", text: query.source },
  ].filter((fact) => fact.text)
  return (
    <dl className="flex min-w-0 flex-wrap gap-x-3.5 gap-y-1 text-caption font-medium text-muted-foreground">
      {facts.map(({ icon: Icon, label, text }) => (
        <div key={label} className="flex min-w-0 items-start gap-1.5">
          <dt className="mt-px shrink-0">
            <Icon aria-hidden className="size-3.5 text-ink-3" />
            <span className="sr-only">{label}</span>
          </dt>
          <dd className="min-w-0 wrap-break-word tabular-nums">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Each choice the model made, in words, with the other ways to count. No SQL needed to correct an answer. */
function AskAssumptions({ items, disabled, onChange }: { items: AskAssumption[]; disabled?: boolean; onChange?: (assumption: string, value: string) => void }) {
  if (items.length === 0) return null
  return (
    <div role="group" aria-label="How it was counted" className="flex min-w-0 flex-wrap gap-1.5">
      {items.map((item) => {
        const current = item.options.find((option) => option.value === item.value)?.label ?? item.value
        return (
          <DropdownMenu key={item.id}>
            <DropdownMenuTrigger
              disabled={disabled || !onChange}
              render={
                <Button variant="outline" size="sm" className="max-w-full">
                  <span className="truncate">
                    <span className="text-muted-foreground">{item.label}: </span>
                    {current}
                  </span>
                  <ChevronDownIcon aria-hidden data-icon="inline-end" className="text-ink-3" />
                </Button>
              }
            />
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuGroup>
                <DropdownMenuLabel>What counts as {item.label.toLowerCase()}</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={item.value} onValueChange={(value: string) => value !== item.value && onChange?.(item.id, value)}>
                  {item.options.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value} closeOnClick>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      })}
    </div>
  )
}

type AskSqlProps = {
  id?: string
  open: boolean
  sql: string
  busy?: boolean
  onRun?: (sql: string) => void
}

/** The query as it ran. Edit swaps it for a field, and Run asks for a new answer from the edited text. */
function AskSql({ id, open, sql, busy, onRun }: AskSqlProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const editRef = React.useRef<HTMLButtonElement>(null)
  const close = () => {
    setDraft(null)
    requestAnimationFrame(() => editRef.current?.focus({ preventScroll: true }))
  }
  return (
    <Collapsible open={open} className="min-w-0 basis-full">
      <CollapsibleContent id={id}>
        {draft === null ? (
          <div className="flex flex-col gap-2 pt-1">
            <CodeBlock code={sql} language="sql" filename="Query" />
            {onRun && (
              <Button ref={editRef} variant="secondary" size="sm" disabled={busy} onClick={() => setDraft(sql)} className="self-start">
                <PencilIcon aria-hidden data-icon="inline-start" />
                Edit query
              </Button>
            )}
          </div>
        ) : (
          <form
            className="flex flex-col gap-2 p-1"
            onSubmit={(event) => {
              event.preventDefault()
              if (!draft.trim()) return
              onRun?.(draft.trim())
              close()
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation()
                close()
              }
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                event.currentTarget.requestSubmit()
              }
            }}
          >
            <Textarea autoFocus spellCheck={false} aria-label="Query" value={draft} onChange={(event) => setDraft(event.target.value)} className="min-h-36 font-mono md:text-ui" />
            <div className="flex gap-1.5">
              <Button type="submit" size="sm" disabled={!draft.trim()}>
                Run query
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={close}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

export { AskAssumptions, AskFacts, AskSql }
