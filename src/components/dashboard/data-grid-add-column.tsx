"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import type { GridField } from "@/components/dashboard/data-grid-model"

type NewColumn = { label: string; question: string; answer: GridField }

const KINDS: Record<GridField["type"], string> = {
  text: "Text",
  number: "Number",
  choice: "One of a list",
  date: "Date",
  link: "Link",
  person: "Person",
  checkbox: "Yes or no",
}

/** Asks for one more agent column: the question, a name and the kind of answer. */
function DataGridAddColumn({ onAdd }: { onAdd: (column: NewColumn) => void }) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [kind, setKind] = React.useState<GridField["type"]>("text")
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="secondary" size="sm" className="h-8" aria-label="Ask for a column" />}>
        <SparklesIcon aria-hidden data-icon="inline-start" />
        <span className="hidden @lg/panel:inline">Ask for a column</span>
        <span className="@lg/panel:hidden">Ask</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverTitle>Ask for a column</PopoverTitle>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            // The popover is a portal, and React would hand this submit to a form around the grid.
            event.stopPropagation()
            const data = new FormData(event.currentTarget)
            const text = (name: string) => String(data.get(name) ?? "").trim()
            if (!text("question")) return
            const options = [...new Set(text("options").split(",").map((o) => o.trim()).filter(Boolean))]
            onAdd({ label: text("label"), question: text("question"), answer: kind === "choice" ? { type: kind, options } : { type: kind } })
            setOpen(false)
            setKind("text")
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-question`}>Question for each row</Label>
            <Textarea id={`${id}-question`} name="question" required rows={3} placeholder="Do they sell to hospitals?" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${id}-label`}>Column name</Label>
              <Input id={`${id}-label`} name="label" required pattern=".*\S.*" autoComplete="off" placeholder="Hospitals" />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${id}-kind`}>Answer</Label>
              <NativeSelect id={`${id}-kind`} className="w-full" value={kind} onChange={(event) => setKind(event.target.value as GridField["type"])}>
                {Object.entries(KINDS).map(([value, label]) => (
                  <NativeSelectOption key={value} value={value}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          {kind === "choice" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-options`}>Choices, with commas between them</Label>
              <Input id={`${id}-options`} name="options" required pattern=".*[^\s,].*" autoComplete="off" placeholder="Yes, No, Planned" />
            </div>
          )}
          <Button type="submit" className="self-end">
            Add column
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export { DataGridAddColumn }
export type { NewColumn }
