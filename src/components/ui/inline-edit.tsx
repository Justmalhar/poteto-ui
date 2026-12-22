"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type InlineEditProps = Omit<React.ComponentProps<"span">, "children" | "defaultValue"> & {
  /** The text on screen. Set it to the new text as soon as onSave runs, so it stays while saving and after a failure. */
  value: string
  /** Called with the trimmed text on Enter or when focus leaves, and again on a retry. */
  onSave: (value: string) => void
  /** What the text is, such as "Chat name". Names the field and starts the error messages. */
  label: string
  /** Set it from your request. */
  status?: "idle" | "saving" | "failed"
  /** Called when the person gives up on a failed save. Adds a Discard button. Put the old text back here. */
  onDiscard?: () => void
  maxLength?: number
  /** A better text offered while editing, such as a title the model wrote. */
  suggestion?: string
  disabled?: boolean
}

// The text and the field share this box, so nothing moves when one replaces the other.
const BOX = "col-start-1 row-start-1 min-w-0 rounded-xs px-1.5 py-0.5 text-start"

function InlineEdit({
  value,
  onSave,
  label,
  status = "idle",
  onDiscard,
  maxLength,
  suggestion,
  disabled = false,
  className,
  ...props
}: InlineEditProps) {
  const id = React.useId()
  const input = React.useRef<HTMLInputElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(value)
  const returnFocus = React.useRef(false)

  const next = draft.trim()
  const over = maxLength !== undefined && next.length > maxLength
  const problem = !editing ? null : !next ? `${label} cannot be empty` : over ? `${next.length - maxLength} over the limit of ${maxLength}` : null

  React.useLayoutEffect(() => {
    if (editing) {
      input.current?.focus()
      input.current?.select()
    } else if (returnFocus.current) {
      returnFocus.current = false
      trigger.current?.focus()
    }
  }, [editing])

  const close = (refocus: boolean) => {
    returnFocus.current = refocus
    setEditing(false)
  }
  const commit = (refocus: boolean) => {
    if (problem) return
    close(refocus)
    if (next !== value || status === "failed") onSave(next)
  }

  return (
    <span data-slot="inline-edit" data-state={editing ? "editing" : status} className={cn("flex min-w-0 max-w-full flex-col items-start", className)} {...props}>
      <span className="-mx-1.5 flex max-w-[calc(100%+12px)] min-w-0 items-center gap-1.5">
        {editing ? (
          <span className="inline-grid min-w-0 max-w-full pointer-coarse:text-[max(1em,16px)]">
            <span aria-hidden className={cn(BOX, "invisible overflow-hidden whitespace-pre")}>{draft || label}</span>
            <input
              ref={input}
              size={1}
              value={draft}
              aria-label={label}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? `${id}-problem` : undefined}
              placeholder={label}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={(event) => {
                if (event.currentTarget.closest("[data-slot=inline-edit]")?.contains(event.relatedTarget)) return
                // Leaving an empty field keeps the old text. Text that is too long stays, so nobody loses it.
                if (!next) close(false)
                else commit(false)
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                if (event.key === "Enter") {
                  event.preventDefault()
                  commit(true)
                } else if (event.key === "Escape") {
                  // Keeps Escape from also closing a dialog or sheet around the field.
                  event.stopPropagation()
                  close(true)
                }
              }}
              className={cn(
                BOX,
                "w-full [font:inherit] tracking-[inherit] text-inherit bg-transparent shadow-[0_0_0_1px_var(--ring)] outline-none placeholder:text-muted-foreground aria-invalid:shadow-[0_0_0_1px_var(--destructive)] forced-colors:outline-1"
              )}
            />
          </span>
        ) : (
          <button
            ref={trigger}
            type="button"
            disabled={disabled}
            aria-disabled={status === "saving" || undefined}
            aria-label={`Edit ${label}: ${value}`}
            title={value}
            onClick={() => {
              if (status === "saving") return
              setDraft(value)
              setEditing(true)
            }}
            className={cn(
              BOX,
              "relative cursor-text truncate [font:inherit] tracking-[inherit] text-inherit outline-none transition-[background-color,box-shadow,opacity] duration-[160ms] enabled:hover:bg-wash focus-visible:shadow-focus disabled:cursor-default aria-disabled:cursor-default aria-disabled:opacity-70 aria-disabled:hover:bg-transparent",
              "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
            )}
          >
            {value}
          </button>
        )}
        {status === "saving" && !editing && <Spinner aria-hidden role="presentation" className="size-3.5 text-ink-3" />}
      </span>
      {problem && <span id={`${id}-problem`} className="mt-1 text-caption font-medium tracking-normal text-destructive-ink">{problem}</span>}
      {editing && suggestion && suggestion !== next && (
        <Button
          type="button"
          variant="secondary"
          size="xs"
          aria-label={`Use suggested text: ${suggestion}`}
          className="mt-1.5 max-w-full tracking-normal"
          // Keeps focus in the field, so the press does not save the old draft first.
          onPointerDown={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setDraft(suggestion)
            input.current?.focus()
          }}
        >
          <SparklesIcon aria-hidden data-icon="inline-start" />
          <span className="min-w-0 truncate">{suggestion}</span>
        </Button>
      )}
      {status === "failed" && !editing && (
        <span className="mt-1 flex flex-wrap items-center gap-x-1 text-caption font-medium tracking-normal text-destructive-ink">
          Not saved
          <Button type="button" variant="ghost" size="xs" onClick={() => onSave(value)}>Retry</Button>
          {onDiscard && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                onDiscard()
                trigger.current?.focus()
              }}
            >
              Discard
            </Button>
          )}
        </span>
      )}
      <span role="status" className="sr-only">
        {over && editing ? `${label} is too long` : problem ?? (status === "saving" ? "Saving" : status === "failed" ? `${label} was not saved` : "")}
      </span>
    </span>
  )
}

export { InlineEdit }
export type { InlineEditProps }
