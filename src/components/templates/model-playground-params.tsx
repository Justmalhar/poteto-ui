"use client"

import * as React from "react"
import { BookmarkPlusIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { ModelPicker } from "@/components/ai/model-picker"
import { LIMITS, PLAYGROUND_MODELS, type PlaygroundParams, type PlaygroundPreset } from "@/components/templates/model-playground-data"

type SliderLimits = { min: number; max: number; step: number }

const clamp = (value: number, { min, max }: SliderLimits) => Math.min(max, Math.max(min, value))
const decimals = (step: number) => (String(step).split(".")[1] ?? "").length

function ParamSlider({ label, hint, value, limits, onChange }: { label: string; hint: string; value: number; limits: SliderLimits; onChange: (value: number) => void }) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${id}-input`} className="text-ui font-medium text-foreground">
          {label}
        </label>
        <Input
          id={`${id}-input`}
          type="number"
          inputMode="decimal"
          min={limits.min}
          max={limits.max}
          step={limits.step}
          value={value}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            const next = e.target.valueAsNumber
            if (!Number.isNaN(next)) onChange(clamp(next, limits))
          }}
          className="h-7 w-[72px] px-2 [appearance:textfield] text-right text-ui tabular-nums md:text-ui [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </div>
      <Slider
        aria-label={label}
        min={limits.min}
        max={limits.max}
        step={limits.step}
        value={value}
        onValueChange={(next) => onChange(Number((Array.isArray(next) ? next[0] : next).toFixed(decimals(limits.step))))}
      />
      <p id={`${id}-hint`} className="text-caption text-muted-foreground">
        {hint}
      </p>
    </div>
  )
}

function StopSequences({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const id = React.useId()
  const [draft, setDraft] = React.useState("")
  const full = value.length >= LIMITS.stop

  const add = () => {
    const next = draft.trim()
    if (!next || full || value.includes(next)) return
    onChange([...value, next])
    setDraft("")
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-input`} className="text-ui font-medium text-foreground">
        Stop sequences
      </label>
      <div
        className="flex min-h-9 flex-wrap items-center gap-1 rounded-sm p-1 shadow-ring transition-shadow duration-[160ms] focus-within:shadow-[0_0_0_1px_var(--ring)] motion-reduce:transition-none"
        onClick={(e) => e.currentTarget.querySelector("input")?.focus()}
      >
        {value.map((stop) => (
          <span key={stop} className="inline-flex h-6 max-w-full items-center gap-0.5 rounded-full bg-wash ps-2 pe-0.5 font-mono text-caption text-foreground">
            <span className="truncate">{stop}</span>
            <button
              type="button"
              aria-label={`Remove stop sequence ${stop}`}
              onClick={() => onChange(value.filter((s) => s !== stop))}
              className="press focus-ring grid size-5 shrink-0 place-items-center rounded-full text-ink-3 outline-none hover:bg-wash-firm hover:text-foreground"
            >
              <XIcon aria-hidden className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={`${id}-input`}
          value={draft}
          disabled={full}
          aria-describedby={`${id}-hint`}
          placeholder={full ? "" : value.length ? "Add another" : "Type and press Enter"}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault()
              add()
            } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1))
          }}
          className="h-6 min-w-24 flex-1 bg-transparent px-1.5 font-mono text-caption text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground"
        />
      </div>
      <p id={`${id}-hint`} className="text-caption text-muted-foreground">
        Up to {LIMITS.stop}. Generation ends before any of them. Write a newline as \n.
      </p>
    </div>
  )
}

function SavePreset({ onSave }: { onSave: (name: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const save = () => {
    if (!name.trim()) return
    onSave(name.trim())
    setName("")
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="secondary" size="icon" aria-label="Save as preset" className="shrink-0" />}>
        <BookmarkPlusIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <PopoverHeader>
          <PopoverTitle>Save preset</PopoverTitle>
          <PopoverDescription>Keeps the system prompt, model and parameters.</PopoverDescription>
        </PopoverHeader>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <Input autoFocus aria-label="Preset name" placeholder="Preset name" value={name} maxLength={32} onChange={(e) => setName(e.target.value)} className="h-8" />
          <Button type="submit" size="sm" disabled={!name.trim()} className="h-8">
            Save
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

type ModelPlaygroundParamsProps = {
  params: PlaygroundParams
  onChange: (patch: Partial<PlaygroundParams>) => void
  presets: PlaygroundPreset[]
  presetId: string | null
  onPresetChange: (id: string) => void
  onSavePreset: (name: string) => void
  /** In compare mode each column picks its own model. */
  compare: boolean
  className?: string
}

function ModelPlaygroundParams({ params, onChange, presets, presetId, onPresetChange, onSavePreset, compare, className }: ModelPlaygroundParamsProps) {
  const id = React.useId()
  const items = presets.map((p) => ({ value: p.id, label: p.name }))
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-col gap-2">
        <span id={`${id}-preset`} className="text-ui font-medium text-foreground">
          Preset
        </span>
        <div className="flex gap-2">
          <Select items={items} value={presetId} onValueChange={(v) => v && onPresetChange(v as string)}>
            <SelectTrigger aria-labelledby={`${id}-preset`} className="min-w-0 flex-1">
              <SelectValue placeholder="Custom" />
            </SelectTrigger>
            <SelectContent>
              {items.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SavePreset onSave={onSavePreset} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-ui font-medium text-foreground">Model</span>
        {compare ? (
          <p className="text-caption text-muted-foreground">Each column picks its own model while you compare.</p>
        ) : (
          <ModelPicker models={PLAYGROUND_MODELS} value={params.model} onValueChange={(model) => onChange({ model })} side="bottom" className="h-9 w-full max-w-none justify-between rounded-sm bg-transparent pr-2.5 shadow-ring hover:bg-wash-faint" />
        )}
      </div>
      <ParamSlider
        label="Temperature"
        hint="Higher is more varied, lower is more focused."
        value={params.temperature}
        limits={LIMITS.temperature}
        onChange={(temperature) => onChange({ temperature })}
      />
      <ParamSlider label="Top P" hint="Samples from the smallest set of tokens that adds up to this share." value={params.topP} limits={LIMITS.topP} onChange={(topP) => onChange({ topP })} />
      <ParamSlider
        label="Max tokens"
        hint="The reply stops here even mid sentence."
        value={params.maxTokens}
        limits={LIMITS.maxTokens}
        onChange={(maxTokens) => onChange({ maxTokens })}
      />
      <StopSequences value={params.stop} onChange={(stop) => onChange({ stop })} />
    </div>
  )
}

export { ModelPlaygroundParams }
export type { ModelPlaygroundParamsProps }
