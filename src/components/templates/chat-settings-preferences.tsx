"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MODELS } from "@/components/templates/chat-composer"
import { INSTRUCTION_LIMIT, LANGUAGES, type Settings } from "@/components/templates/chat-settings-data"
import { SettingGroup, SettingRow } from "@/components/templates/chat-settings-row"

type SectionProps = {
  draft: Settings
  patch: (next: Partial<Settings>) => void
  /** The settings root, so confirm dialogs cover it rather than the page. */
  container?: React.RefObject<HTMLElement | null>
}

const MODEL_ITEMS = MODELS.map((m) => ({ value: m.id, label: m.name }))

function GeneralSection({ draft, patch }: SectionProps) {
  return (
    <SettingGroup>
      <SettingRow label="Theme" description="System follows your device.">
        <ToggleGroup value={[draft.theme]} onValueChange={(v: string[]) => v[0] && patch({ theme: v[0] as Settings["theme"] })} aria-label="Theme">
          <ToggleGroupItem value="light">
            <SunIcon aria-hidden />
            Light
          </ToggleGroupItem>
          <ToggleGroupItem value="dark">
            <MoonIcon aria-hidden />
            Dark
          </ToggleGroupItem>
          <ToggleGroupItem value="system">
            <MonitorIcon aria-hidden />
            System
          </ToggleGroupItem>
        </ToggleGroup>
      </SettingRow>
      <SettingRow label="Language" description="The language the interface and replies use.">
        <Select items={LANGUAGES} value={draft.language} onValueChange={(v) => patch({ language: String(v) })}>
          <SelectTrigger className="w-44" aria-label="Language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => (
              <SelectItem key={l.value} value={l.value}>
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
      <SettingRow inline
        label="Send with Enter"
        htmlFor="settings-enter"
        description={draft.enterSends ? "Enter sends. Shift and Enter add a new line." : "Enter adds a new line. Command and Enter send."}
      >
        <Switch id="settings-enter" checked={draft.enterSends} onCheckedChange={(enterSends) => patch({ enterSends })} />
      </SettingRow>
    </SettingGroup>
  )
}

function CountedTextarea({ id, value, onChange, placeholder }: { id: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  const over = value.length > INSTRUCTION_LIMIT
  return (
    <div className="flex w-full flex-col gap-1.5">
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={over || undefined}
        aria-describedby={`${id}-count`}
        className="min-h-28"
      />
      <span id={`${id}-count`} className={over ? "self-end text-caption text-destructive-ink tabular-nums" : "self-end text-caption text-muted-foreground tabular-nums"}>
        {value.length} / {INSTRUCTION_LIMIT}
      </span>
    </div>
  )
}

function PersonalizationSection({ draft, patch }: SectionProps) {
  return (
    <SettingGroup>
      <SettingRow stack label="What should Poteto know about you?" htmlFor="settings-about" description="Your work, interests and anything that saves you repeating yourself.">
        <CountedTextarea id="settings-about" value={draft.about} onChange={(about) => patch({ about })} placeholder="I'm a product designer who..." />
      </SettingRow>
      <SettingRow stack label="How should Poteto respond?" htmlFor="settings-style" description="Tone, length and format. This applies to every new chat.">
        <CountedTextarea id="settings-style" value={draft.style} onChange={(style) => patch({ style })} placeholder="Keep answers short and..." />
      </SettingRow>
    </SettingGroup>
  )
}

function ModelSection({ draft, patch }: SectionProps) {
  return (
    <SettingGroup>
      <SettingRow label="Default model" description={MODELS.find((m) => m.id === draft.model)?.description}>
        <Select items={MODEL_ITEMS} value={draft.model} onValueChange={(v) => patch({ model: String(v) })}>
          <SelectTrigger className="w-44" aria-label="Default model">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MODEL_ITEMS.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
      <SettingRow label="Temperature" description="Lower is focused and repeatable. Higher is more varied.">
        <div className="flex w-full items-center gap-3 @md:w-56">
          <Slider
            value={draft.temperature}
            min={0}
            max={2}
            step={0.1}
            onValueChange={(v) => patch({ temperature: Math.round((Array.isArray(v) ? v[0] : v) * 10) / 10 })}
            aria-label="Temperature"
            className="flex-1"
          />
          <span className="w-8 text-right text-ui text-foreground tabular-nums">{draft.temperature.toFixed(1)}</span>
        </div>
      </SettingRow>
      <SettingRow label="Max tokens" htmlFor="settings-tokens" description="The longest a single reply can be, from 256 to 32,000.">
        <Input
          id="settings-tokens"
          type="number"
          inputMode="numeric"
          min={256}
          max={32000}
          step={256}
          value={draft.maxTokens}
          onChange={(event) => patch({ maxTokens: Number(event.target.value) })}
          onBlur={() => patch({ maxTokens: Math.min(32000, Math.max(256, Math.round(draft.maxTokens) || 256)) })}
          className="w-32 tabular-nums"
        />
      </SettingRow>
    </SettingGroup>
  )
}

export { GeneralSection, ModelSection, PersonalizationSection }
export type { SectionProps }
