"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"

type ToolApprovalValues = Record<string, string>

type ToolApprovalArgument = {
  id: string
  label: string
  /** What the agent asked for. */
  value: string
  /** Offers a fixed set instead of free text. */
  options?: string[]
  multiline?: boolean
  readOnly?: boolean
  inputMode?: React.ComponentProps<"input">["inputMode"]
}

type ToolApprovalCall = {
  id: string
  name: string
  /** The exact command, shown in full. */
  command: string
  description?: React.ReactNode
}

function ToolApprovalField({
  id,
  argument,
  value,
  locked,
  onChange,
}: {
  id: string
  argument: ToolApprovalArgument
  value: string
  locked: boolean
  onChange: (value: string) => void
}) {
  const field = React.useRef<HTMLDivElement>(null)
  const edited = value !== argument.value
  const blank = edited && !value.trim()
  const shared = {
    id,
    value,
    "aria-invalid": blank || undefined,
    "aria-describedby": edited ? `${id}-hint` : undefined,
  }
  const reset = () => {
    onChange(argument.value)
    field.current?.querySelector<HTMLElement>("input,select,textarea")?.focus()
  }

  return (
    <div data-edited={edited || undefined} className="grid min-w-0 gap-x-3 gap-y-1 @sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <label htmlFor={id} className={cn("text-ui font-medium text-muted-foreground", argument.multiline ? "@sm:pt-1.5" : "self-center")}>
        {argument.label}
      </label>
      {argument.readOnly || locked ? (
        <output id={id} className="min-w-0 text-ui font-medium wrap-break-word whitespace-pre-wrap @sm:py-1.5">
          {value}
        </output>
      ) : (
        <div
          ref={field}
          className="flex min-w-0 items-start gap-1"
          onKeyDown={(event) => {
            // Escape on the card denies the call. In a field it only takes back the edit.
            if (event.key !== "Escape") return
            event.preventDefault()
            event.stopPropagation()
            if (edited) reset()
          }}
        >
          {argument.options ? (
            <NativeSelect {...shared} size="sm" className="w-full min-w-0 flex-1 pointer-coarse:[&_select]:h-11!" onChange={(event) => onChange(event.target.value)}>
              {/* A value outside the list is still what would run, so it has to be the one on show. */}
              {(argument.options.includes(argument.value) ? argument.options : [argument.value, ...argument.options]).map((option) => (
                <NativeSelectOption key={option} value={option}>
                  {option}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ) : argument.multiline ? (
            <Textarea {...shared} rows={3} className="min-h-0 flex-1 px-2.5 py-1.5 md:text-ui" onChange={(event) => onChange(event.target.value)} />
          ) : (
            <Input {...shared} inputMode={argument.inputMode} autoComplete="off" className="h-7 flex-1 px-2.5 md:text-ui pointer-coarse:h-11" onChange={(event) => onChange(event.target.value)} />
          )}
          {edited && (
            <Button type="button" variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label={`Put ${argument.label} back to ${argument.value || "empty"}`} onClick={reset}>
              <RotateCcwIcon aria-hidden />
            </Button>
          )}
        </div>
      )}
      {edited && (
        <p id={`${id}-hint`} className={cn("line-clamp-3 text-caption wrap-break-word @sm:col-start-2", blank ? "text-destructive-ink" : "text-muted-foreground")}>
          {blank ? "This cannot be empty. " : locked ? "Changed by you. " : "Changed. "}
          The agent asked for {argument.value ? <q>{argument.value}</q> : "nothing here"}
        </p>
      )}
    </div>
  )
}

function ToolApprovalCalls({
  calls,
  picked,
  locked,
  onPick,
}: {
  calls: ToolApprovalCall[]
  picked: (id: string) => boolean
  locked: boolean
  onPick: (id: string, on: boolean) => void
}) {
  const id = React.useId()
  return (
    <ul className="flex flex-col gap-1 rounded-md bg-wash p-1">
      {calls.map((call, index) => {
        const on = picked(call.id)
        return (
          <li key={call.id} data-picked={on || undefined} className="flex min-w-0 gap-2.5 rounded-sm bg-card px-2.5 py-2">
            <Checkbox
              id={`${id}-${index}`}
              checked={on}
              disabled={locked}
              onCheckedChange={(checked) => onPick(call.id, checked === true)}
              aria-describedby={`${id}-${index}-command`}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex min-w-0 items-baseline justify-between gap-3">
                <label htmlFor={`${id}-${index}`} className={cn("min-w-0 text-ui/4.5 font-medium wrap-break-word", !on && "text-muted-foreground")}>
                  {call.name}
                </label>
                {!on && <span className="shrink-0 text-caption text-muted-foreground">Left out</span>}
              </div>
              <code id={`${id}-${index}-command`} className={cn("font-mono text-caption wrap-anywhere whitespace-pre-wrap text-foreground", !on && "text-muted-foreground")}>
                {call.command}
              </code>
              {call.description && <p className="text-caption font-normal text-pretty text-muted-foreground">{call.description}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function ToolApprovalReason({ reasons, onDeny, onBack }: { reasons: string[]; onDeny: (reason?: string) => void; onBack: () => void }) {
  const id = React.useId()
  const [text, setText] = React.useState("")
  const root = React.useRef<HTMLFormElement>(null)

  // The Deny button that was pressed is gone, so focus moves to the first answer.
  React.useEffect(() => root.current?.querySelector<HTMLElement>("button,input")?.focus({ preventScroll: true }), [])

  return (
    <form
      ref={root}
      data-slot="tool-approval-reason"
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-2 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none"
      onSubmit={(event) => {
        event.preventDefault()
        onDeny(text.trim() || undefined)
      }}
    >
      <p id={id} className="text-ui font-medium">
        What should the agent know?
      </p>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((reason) => (
          <Button key={reason} type="button" variant="secondary" size="sm" className="h-auto min-h-7 max-w-full py-1 text-left whitespace-normal" onClick={() => onDeny(reason)}>
            {reason}
          </Button>
        ))}
      </div>
      <Input value={text} onChange={(event) => setText(event.target.value)} aria-label="Your own reason" placeholder="Or say it in your own words" className="h-8 px-2.5 md:text-ui pointer-coarse:h-11" />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" variant="secondary" size="sm">
          {text.trim() ? "Deny and send" : "Deny without a reason"}
        </Button>
      </div>
    </form>
  )
}

export { ToolApprovalField, ToolApprovalCalls, ToolApprovalReason }
export type { ToolApprovalArgument, ToolApprovalCall, ToolApprovalValues }
