"use client"

import * as React from "react"
import { BookOpenIcon, BotIcon, ChartLineIcon, CodeXmlIcon, PaletteIcon, PlusIcon, SparklesIcon, UploadIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { MODELS } from "@/components/templates/chat-composer"
import {
  AVATARS,
  INSTRUCTIONS_MAX,
  STARTERS_MAX,
  TOOLS,
  VISIBILITY,
  type AgentDraft,
  type AvatarKey,
  type Visibility,
} from "@/components/templates/agent-builder-data"

const AVATAR_ICONS: Record<AvatarKey, React.ComponentType<{ className?: string }>> = {
  book: BookOpenIcon,
  sparkles: SparklesIcon,
  chart: ChartLineIcon,
  code: CodeXmlIcon,
  palette: PaletteIcon,
  bot: BotIcon,
}

const AVATAR_LABELS: Record<AvatarKey, string> = {
  book: "Book",
  sparkles: "Sparkles",
  chart: "Chart",
  code: "Code",
  palette: "Palette",
  bot: "Robot",
}

const MODEL_ITEMS = MODELS.map((model) => ({ value: model.id, label: model.name }))

function AgentGlyph({ avatar, className }: { avatar: AvatarKey; className?: string }) {
  const Icon = AVATAR_ICONS[avatar]
  return (
    <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-signal/10 text-signal [&_svg]:size-5", className)}>
      <Icon />
    </span>
  )
}

type AgentBuilderFormProps = {
  draft: AgentDraft
  onChange: (patch: Partial<AgentDraft>) => void
  files: ComposerAttachment[]
  onAddFiles: (files: File[]) => void
  onRemoveFile: (id: string) => void
}

function AgentBuilderForm({ draft, onChange, files, onAddFiles, onRemoveFile }: AgentBuilderFormProps) {
  const id = React.useId()
  const fileRef = React.useRef<HTMLInputElement>(null)
  const startersRef = React.useRef<HTMLUListElement>(null)
  const count = draft.instructions.length

  const setStarter = (index: number, value: string) => onChange({ starters: draft.starters.map((s, i) => (i === index ? value : s)) })
  const addStarter = () => {
    onChange({ starters: [...draft.starters, ""] })
    requestAnimationFrame(() => startersRef.current?.querySelector<HTMLInputElement>("li:last-child input")?.focus())
  }

  return (
    <form className="@container mx-auto flex w-full max-w-[560px] flex-col gap-8 px-4 py-6 @md:px-6" onSubmit={(event) => event.preventDefault()}>
      <FieldSet>
        <FieldLegend>Identity</FieldLegend>
        <FieldGroup className="gap-5">
          <div className="flex items-end gap-3">
            <AgentGlyph avatar={draft.avatar} className="size-12 [&_svg]:size-6" />
            <Field className="min-w-0 flex-1">
              <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
              <Input id={`${id}-name`} value={draft.name} maxLength={40} placeholder="Name your agent" onChange={(event) => onChange({ name: event.target.value })} />
            </Field>
          </div>
          <Field>
            <FieldLabel id={`${id}-avatar`}>Avatar</FieldLabel>
            <ToggleGroup
              aria-labelledby={`${id}-avatar`}
              value={[draft.avatar]}
              onValueChange={(value: string[]) => value[0] && onChange({ avatar: value[0] as AvatarKey })}
              className="w-fit! max-w-full flex-wrap"
            >
              {AVATARS.map((avatar) => {
                const Icon = AVATAR_ICONS[avatar]
                return (
                  <ToggleGroupItem key={avatar} value={avatar} aria-label={AVATAR_LABELS[avatar]}>
                    <Icon />
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-description`}>Description</FieldLabel>
            <Input
              id={`${id}-description`}
              value={draft.description}
              maxLength={120}
              placeholder="What does it help with?"
              onChange={(event) => onChange({ description: event.target.value })}
            />
            <FieldDescription>Shown under the name in the preview and the directory.</FieldDescription>
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Behavior</FieldLegend>
        <FieldGroup className="gap-5">
          <Field>
            <div className="flex items-baseline justify-between gap-3">
              <FieldLabel htmlFor={`${id}-instructions`}>Instructions</FieldLabel>
              <span
                id={`${id}-count`}
                className={cn("text-caption text-muted-foreground tabular-nums", count > INSTRUCTIONS_MAX * 0.9 && "text-foreground")}
              >
                {count} / {INSTRUCTIONS_MAX}
              </span>
            </div>
            <Textarea
              id={`${id}-instructions`}
              aria-describedby={`${id}-count`}
              value={draft.instructions}
              maxLength={INSTRUCTIONS_MAX}
              placeholder="How should it answer? What should it never do?"
              onChange={(event) => onChange({ instructions: event.target.value })}
              className="min-h-32"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-model`}>Model</FieldLabel>
            <Select items={MODEL_ITEMS} value={draft.model} onValueChange={(value) => value && onChange({ model: value as string })}>
              <SelectTrigger id={`${id}-model`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODELS.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>{MODELS.find((model) => model.id === draft.model)?.description}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel id={`${id}-starters`}>Conversation starters</FieldLabel>
            <ul ref={startersRef} aria-labelledby={`${id}-starters`} className="flex flex-col gap-2">
                {draft.starters.map((starter, index) => (
                  <li key={index} className="flex items-center gap-1.5">
                    <Input
                      value={starter}
                      maxLength={80}
                      aria-label={`Starter ${index + 1}`}
                      placeholder="A question people can tap to begin"
                      onChange={(event) => setStarter(index, event.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove starter ${index + 1}`}
                      onClick={() => onChange({ starters: draft.starters.filter((_, i) => i !== index) })}
                      className="text-ink-3 hover:text-foreground"
                    >
                      <XIcon aria-hidden />
                    </Button>
                  </li>
                ))}
            </ul>
            {draft.starters.length < STARTERS_MAX && (
              <Button variant="secondary" size="sm" onClick={addStarter} className="w-fit!">
                <PlusIcon aria-hidden data-icon="inline-start" />
                Add starter
              </Button>
            )}
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Tools</FieldLegend>
        <FieldGroup className="gap-2">
          {TOOLS.map((tool) => (
            <FieldLabel key={tool.id}>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>{tool.title}</FieldTitle>
                  <FieldDescription>{tool.description}</FieldDescription>
                </FieldContent>
                <Switch checked={draft.tools[tool.id]} onCheckedChange={(checked) => onChange({ tools: { ...draft.tools, [tool.id]: checked } })} />
              </Field>
            </FieldLabel>
          ))}
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Knowledge</FieldLegend>
        <FieldDescription>PDFs, docs and spreadsheets it can read. Up to 4 files of 20 MB each.</FieldDescription>
        <div className="flex flex-col gap-3">
          <Attachments items={files} onRemove={onRemoveFile} />
          <Button variant="secondary" size="sm" className="w-fit" onClick={() => fileRef.current?.click()}>
            <UploadIcon aria-hidden data-icon="inline-start" />
            Upload files
          </Button>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(event) => {
              if (event.target.files?.length) onAddFiles(Array.from(event.target.files))
              event.target.value = ""
            }}
          />
        </div>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Visibility</FieldLegend>
        <RadioGroup value={draft.visibility} onValueChange={(value) => onChange({ visibility: value as Visibility })} aria-label="Visibility" className="gap-2">
          {VISIBILITY.map((option) => (
            <FieldLabel key={option.value}>
              <Field orientation="horizontal">
                <RadioGroupItem value={option.value} />
                <FieldContent>
                  <FieldTitle>{option.title}</FieldTitle>
                  <FieldDescription>{option.description}</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      </FieldSet>
    </form>
  )
}

export { AgentBuilderForm, AgentGlyph }
