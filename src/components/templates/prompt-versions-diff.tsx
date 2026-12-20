"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FileDiffView } from "@/components/ai/code-diff"
import { diffLines, type ManagedPrompt } from "@/components/templates/prompt-versions-data"

function VersionSelect({ label, prompt, value, onChange }: { label: string; prompt: ManagedPrompt; value: string; onChange: (id: string) => void }) {
  const items = prompt.versions.map((v) => ({ value: v.id, label: `v${v.n}` }))
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v as string)}>
      <SelectTrigger size="sm" aria-label={label} className="w-20">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[...prompt.versions].reverse().map((v) => (
          <SelectItem key={v.id} value={v.id}>
            v{v.n}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

type PromptVersionsDiffProps = {
  prompt: ManagedPrompt
  fromId: string
  toId: string
  onFromChange: (id: string) => void
  onToChange: (id: string) => void
}

function PromptVersionsDiff({ prompt, fromId, toId, onFromChange, onToChange }: PromptVersionsDiffProps) {
  const [view, setView] = React.useState("unified")
  const from = prompt.versions.find((v) => v.id === fromId) ?? prompt.versions[0]
  const to = prompt.versions.find((v) => v.id === toId) ?? prompt.versions.at(-1)!
  const lines = diffLines(from.text, to.text)
  const same = lines.every((l) => l.type === "context")

  return (
    <div className="@container/diff flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VersionSelect label="Compare from" prompt={prompt} value={from.id} onChange={onFromChange} />
        <ArrowRightIcon aria-hidden className="size-4 text-ink-3" />
        <VersionSelect label="Compare to" prompt={prompt} value={to.id} onChange={onToChange} />
        <ToggleGroup aria-label="Diff layout" value={[view]} onValueChange={(v: string[]) => v[0] && setView(v[0])} size="sm" className="ms-auto hidden @2xl/diff:flex">
          <ToggleGroupItem value="unified">Unified</ToggleGroupItem>
          <ToggleGroupItem value="split">Split</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p className="text-caption text-muted-foreground">
        {same ? `v${from.n} and v${to.n} are the same.` : `v${to.n}: ${to.message}. ${to.author.name}, ${to.date}.`}
      </p>
      <FileDiffView key={`${from.id}-${to.id}`} diff={{ path: prompt.file, lines }} split={view === "split"}
        collapsible={false}
        // Prompts are prose, so long lines wrap instead of scrolling sideways.
        className="[&_code]:min-w-0 [&_pre]:wrap-break-word [&_pre]:whitespace-pre-wrap"
      />
    </div>
  )
}

export { PromptVersionsDiff }
