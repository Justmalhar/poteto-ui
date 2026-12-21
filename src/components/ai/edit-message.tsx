"use client"

import * as React from "react"
import { GitBranchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type EditMessageProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  defaultValue: string
  onSave: (value: string) => void
  onCancel: () => void
  note?: React.ReactNode
  autoFocus?: boolean
}

function EditMessage({
  defaultValue,
  onSave,
  onCancel,
  autoFocus = true,
  note = "Saving creates a new branch. The original reply stays one click away.",
  className,
  ...props
}: EditMessageProps) {
  const [value, setValue] = React.useState(defaultValue)
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const noteId = React.useId()
  const changed = value.trim() !== "" && value.trim() !== defaultValue.trim()

  React.useEffect(() => {
    const el = ref.current
    if (!el || !autoFocus) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [autoFocus])

  return (
    <form
      data-slot="edit-message"
      className={cn("ml-auto flex w-full max-w-[min(100%,560px)] flex-col gap-2 rounded-lg bg-wash p-2", className)}
      onSubmit={(event) => {
        event.preventDefault()
        if (changed) onSave(value.trim())
      }}
      {...props}
    >
      <Textarea
        ref={ref}
        value={value}
        aria-label="Edit message"
        aria-describedby={noteId}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return
          if (event.key === "Escape") {
            event.preventDefault()
            onCancel()
          } else if (event.key === "Enter" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }
        }}
        className="min-h-12 resize-none rounded-md border-0 bg-card px-3 py-2 text-prose font-normal shadow-ring focus-visible:shadow-focus focus-visible:ring-0 md:text-prose dark:bg-card"
      />
      <div className="flex flex-wrap items-center gap-2 pl-1">
        <p id={noteId} className="flex min-w-0 flex-[1_1_14rem] items-center gap-1.5 text-caption font-medium text-muted-foreground">
          <GitBranchIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
          <span>{note}</span>
        </p>
        <div className="ml-auto flex gap-1.5">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!changed}>
            Save
          </Button>
        </div>
      </div>
    </form>
  )
}

export { EditMessage }
export type { EditMessageProps }
