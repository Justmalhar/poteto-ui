"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronDownIcon, LockIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ConfirmButton } from "@/components/ui/confirm-button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { RunCard, RunCardFooter, RunCardHead, count, type RunCardProps } from "@/components/ai/run-card"

type ActionArgument = {
  id: string
  label: string
  /** The value the current preview was made with. */
  value: string
  /** Offers a fixed set instead of free text. */
  options?: string[]
  inputMode?: "text" | "decimal" | "numeric" | "email"
  /** The agent may not run with this value. Blocks approval until it changes. */
  error?: string
  readOnly?: boolean
}

type PreviewChange = {
  id: string
  label: string
  before?: string
  after: string
}

type PreviewResult = {
  /** Comes back with the approval, so the server can refuse one that was given to an older preview. */
  id: string
  /** What the action touches, such as 12 orders, 11 people, $612.40. Two or three work best. */
  impact: { value: string; label: string }[]
  /** A sample of the records, before and after. */
  changes?: PreviewChange[]
  /** How many records change in all, when changes is only a sample. */
  total?: number
  /** What cannot be taken back. Approval then asks twice. */
  permanent?: string
}

type ActionPreviewState =
  | { type: "loading"; preview?: PreviewResult }
  | { type: "ready"; preview: PreviewResult }
  /** The target changed after the preview was made, so an approval would be for something else. */
  | { type: "stale"; preview: PreviewResult; reason: string }
  /** The tool has no dry run, or it failed. */
  | { type: "unavailable"; reason: string }
  | { type: "running"; preview?: PreviewResult }
  | { type: "done"; title: string; detail?: string }
  | { type: "failed"; reason: string }
  | { type: "denied" }

type ActionValues = Record<string, string>

type ActionPreviewProps = Omit<RunCardProps, "morph" | "announce" | "children" | "title"> & {
  state: ActionPreviewState
  /** What the agent wants to do, such as "Refund the double charges". */
  title: string
  /** Where it would happen, such as "Stripe, live account". */
  target?: string
  arguments?: ActionArgument[]
  /** Names the outcome, such as "Refund 12 orders". */
  approveLabel?: string
  /** Make a preview with these values. Set them on the arguments, and the state to loading. */
  onPreview: (values: ActionValues) => void
  /** Without a preview, previewId is undefined. */
  onApprove: (values: ActionValues, previewId?: string) => void
  onDeny: () => void
}

const SAMPLE = 3

function Impact({ preview, faded }: { preview?: PreviewResult; faded: boolean }) {
  const cells = preview?.impact ?? [undefined, undefined, undefined]
  return (
    <dl className={cn("mx-2 flex flex-wrap gap-x-4 gap-y-3 rounded-sm bg-wash-faint px-3 py-2.5 @sm:ml-8.5", faded && "text-muted-foreground")}>
      {cells.map((cell, index) => (
        <div key={cell?.label ?? index} className="flex min-w-16 flex-1 flex-col-reverse">
          <dt className="text-caption text-muted-foreground">{cell ? cell.label : <Skeleton className="my-0.5 h-3 w-12" />}</dt>
          <dd className="text-heading font-medium whitespace-nowrap tabular-nums transition-colors duration-[220ms] motion-reduce:transition-none">
            {cell ? cell.value : <Skeleton className="my-1 h-4.5 w-14" />}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function ChangeRow({ change }: { change: PreviewChange }) {
  return (
    <li className="flex min-w-0 items-baseline justify-between gap-3 py-1 text-ui font-normal">
      <span className="min-w-0 wrap-break-word">{change.label}</span>
      <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
        {change.before !== undefined && (
          <>
            <span className="text-muted-foreground">
              <span className="sr-only">from </span>
              {change.before}
            </span>
            <ArrowRightIcon aria-hidden className="size-3 text-ink-3" />
            <span className="sr-only"> to </span>
          </>
        )}
        <span className="font-medium">{change.after}</span>
      </span>
    </li>
  )
}

function Changes({ preview, faded }: { preview: PreviewResult; faded: boolean }) {
  const changes = preview.changes ?? []
  if (changes.length === 0) return null
  const first = changes.slice(0, SAMPLE)
  const rest = changes.slice(SAMPLE)
  const unseen = Math.max(0, (preview.total ?? 0) - changes.length)
  return (
    <Collapsible className={cn("flex flex-col pt-2 pr-2 pl-2 @sm:pl-8.5", faded && "text-muted-foreground")}>
      <ul aria-label="What changes">
        {first.map((change) => (
          <ChangeRow key={change.id} change={change} />
        ))}
      </ul>
      {rest.length > 0 && (
        <>
          <CollapsibleContent>
            <ul aria-label="More changes">
              {rest.map((change) => (
                <ChangeRow key={change.id} change={change} />
              ))}
            </ul>
          </CollapsibleContent>
          <CollapsibleTrigger className="group/more relative flex min-h-7 items-center gap-1 self-start text-ui font-medium text-muted-foreground hover:text-foreground motion-safe:active:not-data-disabled:scale-100 pointer-coarse:min-h-11">
            <span className="group-data-panel-open/more:hidden">Show {rest.length} more</span>
            <span className="hidden group-data-panel-open/more:inline">Show fewer</span>
            <ChevronDownIcon aria-hidden className="size-3.5 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/more:rotate-180 motion-reduce:transition-none" />
          </CollapsibleTrigger>
        </>
      )}
      {unseen > 0 && <p className="py-1 text-ui font-normal text-muted-foreground tabular-nums">and {unseen.toLocaleString("en-US")} more like these</p>}
    </Collapsible>
  )
}

type ArgumentRowProps = { id: string; argument: ActionArgument; value: string; disabled: boolean; onChange: (value: string) => void }

function ArgumentRow({ id, argument, value, disabled, onChange }: ArgumentRowProps) {
  const edited = value !== argument.value
  const field = React.useRef<HTMLDivElement>(null)
  const shared = {
    id,
    value,
    disabled,
    "aria-invalid": (argument.error && !edited) || undefined,
    "aria-describedby": argument.error || edited ? `${id}-hint` : undefined,
  }
  const reset = () => {
    onChange(argument.value)
    field.current?.querySelector<HTMLElement>("input,select")?.focus()
  }
  return (
    <div className="grid min-w-0 gap-x-3 gap-y-1 @sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <label htmlFor={id} className="self-center text-ui font-medium text-muted-foreground">
        {argument.label}
      </label>
      {argument.readOnly ? (
        <output id={id} className="text-ui font-medium wrap-break-word @sm:py-1.5">
          {value}
        </output>
      ) : (
        <div
          ref={field}
          className="flex min-w-0 items-center gap-1"
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !edited) return
            event.stopPropagation()
            reset()
          }}
        >
          {argument.options ? (
            <NativeSelect {...shared} size="sm" className="w-full min-w-0 flex-1 pointer-coarse:[&_select]:h-11!" onChange={(event) => onChange(event.target.value)}>
              {argument.options.map((option) => (
                <NativeSelectOption key={option} value={option}>
                  {option}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ) : (
            <Input {...shared} inputMode={argument.inputMode} autoComplete="off" className="h-7 flex-1 px-2.5 md:text-ui pointer-coarse:h-11" onChange={(event) => onChange(event.target.value)} />
          )}
          {edited && (
            <Button type="button" variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label={`Put ${argument.label} back to ${argument.value}`} onClick={reset}>
              <RotateCcwIcon aria-hidden />
            </Button>
          )}
        </div>
      )}
      {(argument.error || edited) && (
        <p id={`${id}-hint`} className={cn("text-caption @sm:col-start-2", edited ? "text-muted-foreground" : "text-destructive-ink")}>
          {edited ? `Was ${argument.value || "empty"}` : argument.error}
        </p>
      )}
    </div>
  )
}

function headOf(state: ActionPreviewState, edited: boolean, title: string, target?: string): { status: Status; title: string; detail?: string } {
  switch (state.type) {
    case "loading":
      return { status: "running", title, detail: "Working out what this would change" }
    case "ready":
      return { status: "waiting", title, detail: target }
    case "stale":
      return { status: "warning", title, detail: `${state.reason} ${edited ? "" : "Preview again before you approve."}`.trim() }
    case "unavailable":
      return { status: "warning", title, detail: `No preview. ${state.reason}` }
    case "running":
      return { status: "running", title, detail: "Approved, running now" }
    case "done":
      return { status: "done", title: state.title, detail: state.detail }
    case "failed":
      return { status: "failed", title: "This did not run", detail: state.reason }
    case "denied":
      return { status: "cancelled", title: `Denied: ${title}`, detail: "The agent will not run this." }
  }
}

function ActionPreview({
  state,
  title,
  target,
  arguments: args = [],
  approveLabel = "Approve",
  onPreview,
  onApprove,
  onDeny,
  className,
  ...props
}: ActionPreviewProps) {
  const id = React.useId()
  const [drafts, setDrafts] = React.useState<ActionValues>({})
  const values = Object.fromEntries(args.map((argument) => [argument.id, argument.readOnly ? argument.value : (drafts[argument.id] ?? argument.value)]))
  const changed = args.filter((argument) => values[argument.id] !== argument.value)
  const edited = changed.length > 0
  const invalid = args.find((argument) => argument.error)

  const preview = "preview" in state ? state.preview : undefined
  const busy = state.type === "loading" || state.type === "running"
  const over = state.type === "done" || state.type === "denied"
  // An approval only counts for what is on screen, so any difference sends the person back through a preview.
  const outdated = edited || state.type === "stale" || state.type === "failed" || invalid !== undefined
  const faded = state.type === "loading" || state.type === "stale" || edited || invalid !== undefined
  const head = headOf(state, edited, title, target)
  const permanent = preview?.permanent
  const spoken = busy || over || (!edited && !invalid && state.type !== "ready")
    ? [head.title, head.detail].filter(Boolean).join(". ")
    : edited
      ? "Changed. Preview again before you approve."
      : invalid
        ? `${invalid.label}: ${invalid.error}`
        : `Preview ready: ${preview?.impact.map((cell) => `${cell.value} ${cell.label}`).join(", ")}`

  return (
    <RunCard
      data-slot="action-preview"
      data-state={edited && !busy && !over ? "edited" : state.type}
      aria-label={title}
      morph
      announce={spoken}
      className={className}
      {...props}
    >
      <RunCardHead icon={<StatusIcon aria-hidden status={head.status} />} title={head.title} detail={head.detail} />
      {!over && (
        <form
          aria-label={`Details of: ${title}`}
          className={cn(state.type === "running" && "pb-2")}
          onSubmit={(event) => {
            event.preventDefault()
            if (outdated && !busy) onPreview(values)
          }}
        >
          {state.type !== "unavailable" && state.type !== "failed" && (
            <div aria-busy={state.type === "loading" || undefined} className="pt-1">
              <Impact preview={preview} faded={faded} />
              {preview && <Changes preview={preview} faded={faded} />}
            </div>
          )}
          {args.length > 0 && (
            <div className="flex flex-col gap-2 px-2 pt-3 @sm:pl-8.5">
              {args.map((argument) => (
                <ArgumentRow
                  key={argument.id}
                  id={`${id}-${argument.id}`}
                  argument={argument}
                  value={values[argument.id]}
                  disabled={busy}
                  onChange={(value) => setDrafts((all) => ({ ...all, [argument.id]: value }))}
                />
              ))}
            </div>
          )}
          {permanent && !faded && (
            <p className="flex items-start gap-2 px-2 pt-3 text-ui font-normal text-pretty @sm:pl-8.5">
              <LockIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
              <span className="min-w-0">{permanent}</span>
            </p>
          )}
          {state.type !== "running" && (
            <RunCardFooter className="pt-3" note={edited ? `${count(changed.length, "edit")} not in this preview yet` : undefined}>
              <Button type="button" variant="ghost" size="sm" onClick={onDeny}>
                Deny
              </Button>
              {outdated ? (
                <Button type="submit" size="sm" disabled={busy || (invalid !== undefined && !edited)}>
                  Preview again
                </Button>
              ) : permanent || state.type === "unavailable" ? (
                <ConfirmButton size="sm" disabled={busy} labels={{ confirm: "Press again to run" }} onConfirm={() => onApprove(values, preview?.id)}>
                  {state.type === "unavailable" ? "Run without a preview" : approveLabel}
                </ConfirmButton>
              ) : (
                <Button type="button" size="sm" disabled={busy} onClick={() => onApprove(values, preview?.id)}>
                  {approveLabel}
                </Button>
              )}
            </RunCardFooter>
          )}
        </form>
      )}
    </RunCard>
  )
}

export { ActionPreview }
export type { ActionPreviewProps, ActionPreviewState, ActionArgument, ActionValues, PreviewResult, PreviewChange }
