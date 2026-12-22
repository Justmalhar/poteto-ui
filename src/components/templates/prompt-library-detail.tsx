"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, MessageSquarePlusIcon, PencilIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { fieldLabel, fillPrompt, isLong, parseVariables, splitPrompt, type SavedPrompt } from "@/components/templates/prompt-library-data"

type PromptDetailProps = {
  prompt: SavedPrompt
  values: Record<string, string>
  onValuesChange: (values: Record<string, string>) => void
  onEdit: () => void
  onUse: (text: string) => void
}

function PromptPreview({ body, values }: { body: string; values: Record<string, string> }) {
  return (
    <p className="text-prose font-normal break-words whitespace-pre-wrap text-foreground">
      {splitPrompt(body).map((part, i) => {
        if (part.kind === "text") return <React.Fragment key={i}>{part.text}</React.Fragment>
        const value = values[part.name]?.trim()
        return value ? (
          <mark key={i} className="rounded-xs bg-wash-on px-0.5 text-foreground transition-colors duration-[160ms]">
            {value}
          </mark>
        ) : (
          <span key={i} className="rounded-xs bg-track px-1 font-mono text-caption text-ink-3">
            {fieldLabel(part.name).toLowerCase()}
          </span>
        )
      })}
    </p>
  )
}

function PromptDetail({ prompt, values, onValuesChange, onEdit, onUse }: PromptDetailProps) {
  const id = React.useId()
  const formId = `${id}-form`
  const previewId = `${id}-preview`
  const formRef = React.useRef<HTMLFormElement>(null)
  const [copied, setCopied] = React.useState(false)
  const [missing, setMissing] = React.useState(false)
  const vars = parseVariables(prompt.body)
  const empty = vars.filter((v) => !values[v]?.trim())
  const filled = fillPrompt(prompt.body, values)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(filled)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const use = (event: React.FormEvent) => {
    event.preventDefault()
    if (empty.length) {
      setMissing(true)
      formRef.current?.querySelector<HTMLElement>(`[name="${empty[0]}"]`)?.focus()
      return
    }
    onUse(filled)
  }

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Badge variant="secondary">{prompt.category}</Badge>
            <h2 className="text-heading font-medium text-foreground">{prompt.title}</h2>
            <p className="text-ui text-muted-foreground">{prompt.description}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onEdit} className="shrink-0">
            <PencilIcon aria-hidden data-icon="inline-start" />
            Edit
          </Button>
        </div>
        <p className="text-caption text-muted-foreground">
          {prompt.updated}, used {prompt.uses} times
        </p>
      </header>

      <form ref={formRef} id={formId} noValidate onSubmit={use} className="flex flex-col gap-3">
        <h3 className="text-ui font-medium text-muted-foreground">{vars.length ? "Fill in" : "No fields in this prompt"}</h3>
        {vars.length > 0 && (
          <div className="grid grid-cols-1 gap-3 @xl/detail:grid-cols-2">
            {vars.map((name) => {
              const long = isLong(name)
              const invalid = missing && !values[name]?.trim()
              const control = {
                id: `${id}-${name}`,
                name,
                value: values[name] ?? "",
                placeholder: fieldLabel(name),
                "aria-invalid": invalid || undefined,
              }
              return (
                <Field key={name} data-invalid={invalid || undefined} className={long ? "@xl/detail:col-span-2" : undefined}>
                  <FieldLabel htmlFor={control.id}>{fieldLabel(name)}</FieldLabel>
                  {long ? (
                    <Textarea {...control} onChange={(e) => onValuesChange({ ...values, [name]: e.target.value })} className="min-h-24 font-mono text-ui" />
                  ) : (
                    <Input {...control} onChange={(e) => onValuesChange({ ...values, [name]: e.target.value })} />
                  )}
                </Field>
              )
            })}
          </div>
        )}
      </form>

      <section aria-labelledby={previewId} className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 id={previewId} className="text-ui font-medium text-muted-foreground">
            Preview
          </h3>
          <span className="text-caption text-muted-foreground" aria-live="polite">
            {vars.length ? `${vars.length - empty.length} of ${vars.length} filled` : ""}
          </span>
        </div>
        <div className="rounded-md bg-wash-faint p-4">
          <PromptPreview body={prompt.body} values={values} />
        </div>
      </section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center justify-end gap-2 bg-background px-1 pt-2 pb-4">
        {missing && empty.length > 0 && (
          <p role="alert" className="w-full text-ui text-destructive-ink @xl/detail:mr-auto @xl/detail:w-auto">
            Fill in {empty.length === 1 ? "1 more field" : `${empty.length} more fields`} first.
          </p>
        )}
        <Button variant="secondary" onClick={copy} className="min-w-24">
          {copied ? <CheckIcon aria-hidden data-icon="inline-start" className="text-ok" /> : <CopyIcon aria-hidden data-icon="inline-start" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button type="submit" form={formId}>
          <MessageSquarePlusIcon aria-hidden data-icon="inline-start" />
          Use in chat
        </Button>
      </div>
    </div>
  )
}

export { PromptDetail, PromptPreview }
export type { PromptDetailProps }
