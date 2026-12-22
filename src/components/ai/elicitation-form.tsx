"use client"

import * as React from "react"
import { ExternalLinkIcon, LockIcon, PlugIcon, ShieldAlertIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

type Option = { const: string; title: string }
type Base = { title?: string; description?: string }

/** The flat subset of JSON Schema that MCP allows in a form request. */
type ElicitationProperty =
  | (Base & { type: "string"; minLength?: number; maxLength?: number; format?: "email" | "uri" | "date" | "date-time"; default?: string; enum?: string[]; oneOf?: Option[] })
  | (Base & { type: "number" | "integer"; minimum?: number; maximum?: number; default?: number })
  | (Base & { type: "boolean"; default?: boolean })
  | (Base & { type: "array"; minItems?: number; maxItems?: number; items: { type?: "string"; enum?: string[]; anyOf?: Option[] }; default?: string[] })

type ElicitationSchema = { type: "object"; properties: Record<string, ElicitationProperty>; required?: string[] }

/** The params of an `elicitation/create` request, as the server sent them. */
type ElicitationRequest =
  | { mode?: "form"; message: string; requestedSchema: ElicitationSchema }
  | { mode: "url"; message: string; url: string }

type ElicitationContent = Record<string, string | number | boolean | string[]>
type ElicitationResponse = { action: "accept"; content?: ElicitationContent } | { action: "decline" } | { action: "cancel" }
type ElicitationStatus = "pending" | "sending" | "waiting" | "accepted" | "declined" | "cancelled" | "expired"

type Draft = Record<string, string | boolean | string[]>
type Errors = Record<string, string | undefined>

const SETTLED: Record<Exclude<ElicitationStatus, "pending" | "sending" | "waiting">, { icon: Status; text: (server: string) => string }> = {
  accepted: { icon: "done", text: (server) => `Sent to ${server}` },
  declined: { icon: "cancelled", text: (server) => `You said no to ${server}` },
  cancelled: { icon: "skipped", text: (server) => `You closed this. ${server} may ask again` },
  expired: { icon: "warning", text: (server) => `${server} stopped waiting. Nothing was sent` },
}

// MCP bars servers from asking for secrets in a form.
const SECRET = /\b(password|passcode|passphrase|secret|api key|access token|auth token|private key|recovery code|cvv|cvc|card number)\b/i
const asWords = (text: string) => text.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ")

const INPUT_TYPE = { email: "email", uri: "url", date: "date", "date-time": "datetime-local" }

const labelOf = (name: string, property: ElicitationProperty) => property.title ?? asWords(name).replace(/^./, (letter) => letter.toUpperCase())

function optionsOf(property: ElicitationProperty): Option[] | null {
  if (property.type === "array") return property.items.anyOf ?? (property.items.enum ?? []).map((value) => ({ const: value, title: value }))
  if (property.type !== "string") return null
  return property.oneOf ?? property.enum?.map((value) => ({ const: value, title: value })) ?? null
}

function draftOf(schema: ElicitationSchema): Draft {
  return Object.fromEntries(
    Object.entries(schema.properties).map(([name, property]) => [name, property.type === "boolean" ? (property.default ?? false) : property.type === "array" ? (property.default ?? []) : String(property.default ?? "")])
  )
}

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}

function checkField(property: ElicitationProperty, value: Draft[string], required: boolean): string | undefined {
  if (property.type === "boolean") return
  if (property.type === "array") {
    const count = (value as string[]).length
    const least = Math.max(property.minItems ?? 0, required ? 1 : 0)
    if (count < least) return `Pick at least ${least}`
    if (property.maxItems !== undefined && count > property.maxItems) return `Pick at most ${property.maxItems}`
    return
  }
  const text = (value as string).trim()
  if (!text) return required ? (optionsOf(property) ? "Pick one" : "This is needed") : undefined
  if (property.type !== "string") {
    const number = Number(text)
    if (!Number.isFinite(number)) return "Use a number"
    if (property.type === "integer" && !Number.isInteger(number)) return "Use a whole number"
    if (property.minimum !== undefined && number < property.minimum) return `Use ${property.minimum} or more`
    if (property.maximum !== undefined && number > property.maximum) return `Use ${property.maximum} or less`
    return
  }
  const options = optionsOf(property)
  if (options) return options.some((option) => option.const === text) ? undefined : "Pick one from the list"
  if (property.minLength !== undefined && text.length < property.minLength) return `Use at least ${plural(property.minLength, "character")}`
  if (property.maxLength !== undefined && text.length > property.maxLength) return `Use at most ${plural(property.maxLength, "character")}`
  if (property.format === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return "Use a full email address"
  if (property.format === "uri" && !URL.canParse(text)) return "Use a full link that starts with https://"
  if ((property.format === "date" || property.format === "date-time") && Number.isNaN(Date.parse(text))) return "Use a full date"
}

/** Checks a draft against the schema. Returns the content to send, or one message per field. */
function checkElicitation(schema: ElicitationSchema, draft: Draft): { content: ElicitationContent; errors: null } | { content: null; errors: Errors } {
  const errors: Errors = {}
  const content: ElicitationContent = {}
  for (const [name, property] of Object.entries(schema.properties)) {
    const value = draft[name]
    const error = checkField(property, value, schema.required?.includes(name) ?? false)
    if (error) errors[name] = error
    else if (typeof value !== "string") {
      if (typeof value === "boolean" || value.length) content[name] = value
    } else if (value.trim()) {
      const text = value.trim()
      content[name] = property.type === "string" ? (property.format === "date-time" ? new Date(text).toISOString() : text) : Number(text)
    }
  }
  return Object.keys(errors).length ? { content: null, errors } : { content, errors: null }
}

type ElicitationLink = { ok: true; href: string; host: string; rest: string; lookalike: boolean } | { ok: false; reason: string }

/** Reads the link of a link request. Anything other than a plain https address is refused. */
function readElicitationLink(value: string): ElicitationLink {
  if (!URL.canParse(value)) return { ok: false, reason: "This is not a working link." }
  const url = new URL(value)
  if (url.protocol !== "https:") return { ok: false, reason: `This link starts with ${url.protocol} and only https links can be opened.` }
  // "https://bank.example@other.example" opens other.example.
  if (url.username || url.password) return { ok: false, reason: `This link hides its real address, ${url.host}, behind another name.` }
  return { ok: true, href: url.href, host: url.host, rest: `${url.pathname}${url.search}${url.hash}`.replace(/^\/$/, ""), lookalike: /(^|\.)xn--/.test(url.hostname) }
}

type FieldRowProps = {
  id: string
  name: string
  property: ElicitationProperty
  value: Draft[string]
  required: boolean
  error?: string
  disabled: boolean
  onChange: (value: Draft[string]) => void
}

function FieldRow({ id, name, property, value, required, error, disabled, onChange }: FieldRowProps) {
  const label = labelOf(name, property)
  const options = optionsOf(property)
  const help = [property.description && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined
  const shared = { id, disabled, "aria-invalid": error ? true : undefined, "aria-describedby": help, "aria-required": required || undefined }
  const optional = !required && property.type !== "boolean" && <span className="font-normal text-muted-foreground">Optional</span>
  const notes = (
    <>
      {property.description && <FieldDescription id={`${id}-help`}>{property.description}</FieldDescription>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </>
  )

  if (property.type === "boolean") {
    return (
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          {notes}
        </FieldContent>
        <Switch {...shared} checked={value as boolean} onCheckedChange={onChange} />
      </Field>
    )
  }

  // Up to four choices are shown at once. More go in a menu.
  if (options && (property.type === "array" || options.length <= 4)) {
    const picked = value as string[]
    return (
      <FieldSet className="gap-2.5" aria-describedby={help}>
        <FieldLegend variant="label" className="mb-2.5 flex gap-2">{label}{optional}</FieldLegend>
        {property.type === "array" ? (
          <div className="grid gap-2.5 @md:grid-cols-2">
            {options.map((option, i) => (
              <Field key={option.const} orientation="horizontal">
                <Checkbox
                  {...shared}
                  id={i === 0 ? id : `${id}-${i}`}
                  checked={picked.includes(option.const)}
                  // Kept in the order of the schema, whatever order they were ticked in.
                  onCheckedChange={(on) => onChange(options.map((entry) => entry.const).filter((entry) => (entry === option.const ? on : picked.includes(entry))))}
                />
                <FieldLabel htmlFor={i === 0 ? id : `${id}-${i}`} className="font-normal">{option.title}</FieldLabel>
              </Field>
            ))}
          </div>
        ) : (
          <RadioGroup value={value as string} onValueChange={(next) => onChange(next as string)} disabled={disabled} aria-label={label} className="gap-2.5 @md:grid-cols-2">
            {options.map((option, i) => (
              <Field key={option.const} orientation="horizontal">
                <RadioGroupItem id={i === 0 ? id : `${id}-${i}`} value={option.const} aria-invalid={error ? true : undefined} />
                <FieldLabel htmlFor={i === 0 ? id : `${id}-${i}`} className="font-normal">{option.title}</FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        )}
        {notes}
      </FieldSet>
    )
  }

  const text = value as string
  const change = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(event.target.value)
  const type = property.type === "string" && property.format ? INPUT_TYPE[property.format] : "text"
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}{optional}</FieldLabel>
      {options ? (
        <NativeSelect {...shared} value={text} onChange={change} className="w-full">
          <NativeSelectOption value="" disabled={required}>{required ? "Pick one" : "None"}</NativeSelectOption>
          {options.map((option) => <NativeSelectOption key={option.const} value={option.const}>{option.title}</NativeSelectOption>)}
        </NativeSelect>
      ) : property.type === "string" && (property.maxLength ?? 0) > 120 ? (
        <Textarea {...shared} value={text} onChange={change} className="min-h-16" />
      ) : (
        <Input {...shared} type={type} inputMode={property.type === "integer" ? "numeric" : property.type === "number" ? "decimal" : undefined} value={text} onChange={change} />
      )}
      {notes}
    </Field>
  )
}

type ElicitationFormProps = Omit<React.ComponentProps<"section">, "children"> & {
  /** Who is asking. Take the name from your own server list, not from the request. */
  server: { name: string; icon?: React.ReactNode }
  /** The tool call that is paused, such as "Create shipment". */
  tool?: string
  request: ElicitationRequest
  status?: ElicitationStatus
  /** Problems the server found after sending, by field name. */
  errors?: Errors
  /** How long the server still waits, such as "Waits 4 more minutes". */
  deadline?: string
  onRespond?: (response: ElicitationResponse) => void
  /** Continue after a link was opened. */
  onContinue?: () => void
  /** Adds Answer now to a closed or expired request. */
  onReopen?: () => void
  stroke?: boolean
}

function ElicitationForm({ server, tool, request, status = "pending", errors: serverErrors, deadline, onRespond, onContinue, onReopen, stroke = true, className, ...props }: ElicitationFormProps) {
  const id = React.useId()
  const rootRef = React.useRef<HTMLElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const pressed = React.useRef(false)
  const schema = request.mode === "url" ? null : request.requestedSchema
  const [draft, setDraft] = React.useState<Draft>(() => (schema ? draftOf(schema) : {}))
  const [errors, setErrors] = React.useState<Errors>({})
  const link = request.mode === "url" ? readElicitationLink(request.url) : null
  const secret = schema && Object.entries(schema.properties).find(([name, property]) => SECRET.test(`${asWords(name)} ${property.title ?? ""}`))
  const refused = secret ? `${server.name} asked for "${labelOf(...secret)}" in a form. Secrets do not belong here, so this cannot be sent.` : link && !link.ok ? link.reason : null
  const open = status === "pending" || status === "sending" || status === "waiting"
  const sending = status === "sending"

  // The pressed button leaves with the form, so focus stays on the card.
  React.useEffect(() => {
    // Sending disables the fields, and the browser drops their focus only after this runs. Wait for the outcome.
    if (!pressed.current || status === "sending") return
    pressed.current = false
    if (document.activeElement === document.body || !rootRef.current?.contains(document.activeElement)) rootRef.current?.focus({ preventScroll: true })
  }, [status])

  const respond = (response: ElicitationResponse) => {
    pressed.current = true
    onRespond?.(response)
  }

  const send = (event: React.FormEvent) => {
    event.preventDefault()
    if (!schema || refused || sending) return
    const result = checkElicitation(schema, draft)
    setErrors(result.errors ?? {})
    if (result.content) return respond({ action: "accept", content: result.content })
    const first = Object.keys(schema.properties).findIndex((name) => result.errors[name])
    formRef.current?.querySelector<HTMLElement>(`[id="${id}-${first}"]`)?.focus()
  }

  const card = cn("@container w-full min-w-0 rounded-lg bg-card text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)

  if (!open) {
    const { icon, text } = SETTLED[status]
    return (
      <section ref={rootRef} tabIndex={-1} data-slot="elicitation-form" data-status={status} aria-label={`Request from ${server.name}`} className={card} {...props}>
        <div className="flex min-h-12 items-center gap-2.5 py-2 ps-4 pe-2.5">
          <StatusIcon aria-hidden status={icon} />
          <p role="status" className="min-w-0 flex-1 text-ui font-medium">
            {text(server.name)}
            {status === "accepted" && tool && <span className="text-muted-foreground">, for {tool}</span>}
          </p>
          {onReopen && (status === "cancelled" || status === "expired") && (
            <Button variant="secondary" size="sm" onClick={() => { pressed.current = true; onReopen() }}>Answer now</Button>
          )}
        </div>
      </section>
    )
  }

  return (
    <section ref={rootRef} tabIndex={-1} data-slot="elicitation-form" data-status={status} aria-labelledby={`${id}-title`} className={card} {...props}>
      <div className="flex min-w-0 flex-col gap-4 p-4">
        <header className="flex min-w-0 items-start gap-3">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-ink-3 [&_svg]:size-4">{server.icon ?? <PlugIcon />}</span>
          <div className="min-w-0 flex-1 self-center">
            <h3 id={`${id}-title`} className="text-label font-medium wrap-break-word">{server.name} {link ? "wants to open a page" : "needs an answer"}</h3>
            {tool && <p className="truncate text-caption font-medium text-muted-foreground">{tool} is paused</p>}
          </div>
          <Button variant="ghost" size="icon-sm" aria-label="Close without answering" onClick={() => respond({ action: "cancel" })} className="-mt-0.5 -mr-1 text-ink-3 hover:text-foreground"><XIcon /></Button>
        </header>

        <p className="text-ui font-normal text-pretty wrap-break-word">{request.message}</p>

        {refused && (
          <p role="alert" className="flex items-start gap-2 rounded-sm bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] p-3 text-ui font-medium text-pretty">
            <ShieldAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-destructive" />
            <span className="min-w-0 wrap-break-word">{refused}</span>
          </p>
        )}

        {link?.ok && (
          <div className="flex min-w-0 flex-col gap-2 rounded-sm bg-wash-faint p-3">
            <p className="flex min-w-0 items-start gap-2 text-label font-medium">
              <LockIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
              {/* The whole address wraps. Cutting it short would hide where the link goes. */}
              <span dir="ltr" className="min-w-0 wrap-anywhere"><span className="sr-only">https://</span>{link.host}<span className="font-normal text-muted-foreground">{link.rest}</span></span>
            </p>
            {link.lookalike && (
              <p className="flex items-start gap-2 text-ui font-medium">
                <StatusIcon aria-hidden status="warning" className="mt-px" />
                This name uses letters that can pass for others. Check it before you go on.
              </p>
            )}
          </div>
        )}

        {status === "waiting" ? (
          <>
            <p role="status" className="flex items-start gap-2 text-ui font-medium">
              <StatusIcon aria-hidden status="running" className="mt-px" />
              Finish in the tab that opened. What you do there stays between you and that page.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {link?.ok && <LinkButton href={link.href} variant="secondary">Open again</LinkButton>}
              <Button size="sm" onClick={() => { pressed.current = true; onContinue?.() }}>I am done there</Button>
            </div>
          </>
        ) : (
          <form ref={formRef} noValidate onSubmit={send} className="flex min-w-0 flex-col gap-4">
            {schema && !refused && Object.entries(schema.properties).map(([name, property], i) => (
              <FieldRow
                key={name}
                id={`${id}-${i}`}
                name={name}
                property={property}
                value={draft[name]}
                required={schema.required?.includes(name) ?? false}
                error={name in errors ? errors[name] : serverErrors?.[name]}
                disabled={sending}
                onChange={(value) => {
                  setDraft((prev) => ({ ...prev, [name]: value }))
                  setErrors((prev) => ({ ...prev, [name]: undefined }))
                }}
              />
            ))}
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
              <p className="min-w-0 basis-full text-caption font-normal text-pretty text-muted-foreground @md:flex-1 @md:basis-0">
                {refused ? "Nothing has been sent." : deadline ?? (link ? "The page opens in a new tab." : `Only ${server.name} gets these answers.`)}
              </p>
              <Button variant="secondary" size="sm" disabled={sending} onClick={() => respond({ action: "decline" })}>Decline</Button>
              {!refused && (link?.ok ? (
                <LinkButton href={link.href} onClick={() => respond({ action: "accept" })}>Open page</LinkButton>
              ) : (
                <Button type="submit" size="sm" loading={sending}>Send answers</Button>
              ))}
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

// A real link, so the browser shows the address on hover and the new page gets no handle on this one.
function LinkButton({ href, variant = "default", onClick, children }: { href: string; variant?: "default" | "secondary"; onClick?: () => void; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={buttonVariants({ variant, size: "sm" })}>
      {children}
      <ExternalLinkIcon data-icon="inline-end" aria-hidden />
    </a>
  )
}

export { ElicitationForm, checkElicitation, readElicitationLink }
export type { ElicitationFormProps, ElicitationRequest, ElicitationSchema, ElicitationProperty, ElicitationResponse, ElicitationContent, ElicitationStatus, ElicitationLink }
