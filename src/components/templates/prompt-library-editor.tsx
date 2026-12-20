"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { fieldLabel, parseVariables, type SavedPrompt } from "@/components/templates/prompt-library-data"

type PromptDraft = Pick<SavedPrompt, "title" | "category" | "description" | "body">
type DraftErrors = Partial<Record<keyof PromptDraft, string>>

type PromptEditorProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The prompt being edited, or null to create one. */
  prompt: SavedPrompt | null
  categories: string[]
  defaultCategory: string
  onSave: (draft: PromptDraft) => void
  container: React.RefObject<HTMLElement | null>
  /** Bump on every open so the form starts fresh without blanking during the close animation. */
  session: number
}

function EditorForm({ prompt, categories, defaultCategory, onSave, onCancel }: Omit<PromptEditorProps, "open" | "onOpenChange" | "container" | "session"> & { onCancel: () => void }) {
  const [draft, setDraft] = React.useState<PromptDraft>(
    prompt ? { title: prompt.title, category: prompt.category, description: prompt.description, body: prompt.body } : { title: "", category: defaultCategory, description: "", body: "" }
  )
  const [errors, setErrors] = React.useState<DraftErrors>({})
  const vars = parseVariables(draft.body)
  const items = categories.map((c) => ({ value: c, label: c }))

  const set = (key: keyof PromptDraft, value: string) => {
    setDraft((d) => ({ ...d, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const found: DraftErrors = {}
    if (!draft.title.trim()) found.title = "Give the prompt a name."
    if (!draft.body.trim()) found.body = "Write the prompt text."
    setErrors(found)
    if (Object.keys(found).length) return
    onSave({ ...draft, title: draft.title.trim(), description: draft.description.trim(), body: draft.body.trim() })
  }

  return (
    <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pt-5 pb-6">
        <Field data-invalid={errors.title ? true : undefined}>
          <FieldLabel htmlFor="prompt-title">Name</FieldLabel>
          <Input
            id="prompt-title"
            autoFocus
            value={draft.title}
            placeholder="Weekly status update"
            onChange={(e) => set("title", e.target.value)}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "prompt-title-error" : undefined}
          />
          <FieldError id="prompt-title-error">{errors.title}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="prompt-category">Category</FieldLabel>
          <Select items={items} value={draft.category} onValueChange={(v) => v && set("category", String(v))}>
            <SelectTrigger id="prompt-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="prompt-description">Description</FieldLabel>
          <Input id="prompt-description" value={draft.description} placeholder="Optional. What it is good for." onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field data-invalid={errors.body ? true : undefined}>
          <FieldLabel htmlFor="prompt-body">Prompt</FieldLabel>
          <Textarea
            id="prompt-body"
            value={draft.body}
            placeholder={"Summarize what {{team}} shipped this week for {{audience}}."}
            onChange={(e) => set("body", e.target.value)}
            aria-invalid={errors.body ? true : undefined}
            aria-describedby="prompt-body-help"
            className="min-h-48 font-mono text-ui"
          />
          <FieldError>{errors.body}</FieldError>
          <FieldDescription id="prompt-body-help">Wrap a word in double braces, like {"{{topic}}"}, to turn it into a field.</FieldDescription>
        </Field>
        <div className="flex flex-col gap-2" aria-live="polite">
          <span className="text-ui font-medium text-muted-foreground">{vars.length ? `${vars.length} ${vars.length === 1 ? "field" : "fields"}` : "No fields yet"}</span>
          {vars.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {vars.map((v) => (
                <Badge key={v} variant="secondary" className="font-mono">
                  {fieldLabel(v).toLowerCase()}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
      <SheetFooter className="flex-row justify-end pt-4 pb-4 shadow-[inset_0_1px_0_var(--border)]">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{prompt ? "Save changes" : "Create prompt"}</Button>
      </SheetFooter>
    </form>
  )
}

function PromptEditor({ open, onOpenChange, prompt, categories, defaultCategory, onSave, container, session }: PromptEditorProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent container={container} className="gap-0">
        <SheetHeader>
          <SheetTitle>{prompt ? "Edit prompt" : "New prompt"}</SheetTitle>
          <SheetDescription>{prompt ? "Changes apply the next time anyone uses it." : "Save a prompt your team can fill in and reuse."}</SheetDescription>
        </SheetHeader>
        <EditorForm key={session} prompt={prompt} categories={categories} defaultCategory={defaultCategory} onSave={onSave} onCancel={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  )
}

export { PromptEditor }
export type { PromptDraft }
