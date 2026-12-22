"use client"

import * as React from "react"
import { CheckIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CONTACT_NEEDS, rankAnswers, type ContactAnswer, type ContactNeed } from "@/components/sections/contact-section-data"
import { ActionLink, SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type ContactValues = { need: string; name: string; email: string; company: string; message: string }

type ContactSectionProps = Omit<React.ComponentProps<"section">, "title" | "onSubmit"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  needs?: ContactNeed[]
  defaultNeed?: string
  /** Resolve when it is sent. Throw an Error to show its message and keep what was typed. */
  onSubmit?: (values: ContactValues) => void | Promise<void>
  /** Called when a suggested answer was enough and no message is needed. */
  onAnswered?: (answer: ContactAnswer) => void
}

type Status = { phase: "writing" } | { phase: "sending" } | { phase: "failed"; reason: string } | { phase: "sent"; email: string } | { phase: "answered" }
type Errors = Partial<Record<"name" | "email" | "message", string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function check(values: ContactValues): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = "Enter your name."
  if (!values.email.trim()) errors.email = "Enter your email, so we can write back."
  else if (!EMAIL.test(values.email.trim())) errors.email = "That address looks incomplete. Check for a missing @ or domain."
  if (!values.message.trim()) errors.message = "Write a line or two about what you need."
  return errors
}

function Answers({ answers, message, onAnswered }: { answers: ContactAnswer[]; message: string; onAnswered: (answer: ContactAnswer) => void }) {
  return (
    <div className="flex flex-col gap-1 rounded-md bg-wash-faint p-1.5">
      <p className="px-3 pt-2 pb-1 text-ui font-medium text-muted-foreground">{message.trim() ? "One of these may answer it" : "Asked most often"}</p>
      <Accordion>
        {rankAnswers(answers, message).slice(0, 3).map((answer) => (
          <AccordionItem key={answer.question} value={answer.question}>
            <AccordionTrigger className="px-3">{answer.question}</AccordionTrigger>
            <AccordionContent className="flex flex-col items-start gap-3 px-3 pt-1 pb-3">
              <p className="font-normal text-pretty">{answer.answer}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => onAnswered(answer)}>
                  That answered it
                </Button>
                {answer.href && <ActionLink action={{ label: "Read more", href: answer.href }} className="h-7 text-ui no-underline!" />}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

function Outcome({ title, height, children, action, onAction }: { title: string; height: number; children: React.ReactNode; action: string; onAction: () => void }) {
  return (
    <div
      // The form this replaces held the focus.
      ref={(panel) => panel?.focus({ preventScroll: true })}
      tabIndex={-1}
      role="status"
      style={{ minHeight: height }}
      className="flex animate-in flex-col items-center justify-center gap-2 px-4 text-center outline-none fade-in duration-[260ms] motion-reduce:animate-none"
    >
      <span aria-hidden className="mb-2 grid size-11 place-items-center rounded-full bg-wash text-ok">
        <CheckIcon className="size-5" strokeWidth={2.5} />
      </span>
      <p className="text-heading font-medium">{title}</p>
      <p className="max-w-sm text-label font-normal text-pretty text-muted-foreground">{children}</p>
      <Button variant="secondary" className="mt-4" onClick={onAction}>
        {action}
      </Button>
    </div>
  )
}

function ContactSection({
  eyebrow = "Contact",
  title = "Reach a person.",
  description = "Tell us what you need and it goes to the team that can fix it.",
  needs = CONTACT_NEEDS,
  defaultNeed = needs[0]?.id,
  onSubmit,
  onAnswered,
  className,
  ...props
}: ContactSectionProps) {
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  const [values, setValues] = React.useState<ContactValues>({ need: defaultNeed, name: "", email: "", company: "", message: "" })
  const [errors, setErrors] = React.useState<Errors>({})
  const [status, setStatus] = React.useState<Status>({ phase: "writing" })
  const need = needs.find((item) => item.id === values.need) ?? needs[0]
  const sending = status.phase === "sending"
  // The panel keeps the height of the form it replaces, so the page below stays where it was.
  const [height, setHeight] = React.useState(0)
  const hold = () => setHeight(form.current?.offsetHeight ?? 0)

  const set = (field: keyof ContactValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = event.target
    setValues((current) => ({ ...current, [field]: value }))
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (sending) return
    const found = check(values)
    setErrors(found)
    const first = (["name", "email", "message"] as const).find((field) => found[field])
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    setStatus({ phase: "sending" })
    try {
      await onSubmit?.({ ...values, company: need.company ? values.company : "" })
      hold()
      setStatus({ phase: "sent", email: values.email.trim() })
    } catch (reason) {
      setStatus({ phase: "failed", reason: reason instanceof Error ? reason.message : "Something went wrong on our side." })
    }
  }

  const restart = () => {
    setValues((current) => ({ ...current, message: "" }))
    setStatus({ phase: "writing" })
  }

  const text = (field: "name" | "email" | "company", label: string, extra: React.ComponentProps<typeof Input>) => {
    const error = field === "company" ? undefined : errors[field]
    return (
      <Field data-invalid={!!error || undefined}>
        <FieldLabel htmlFor={`${id}-${field}`}>{label}</FieldLabel>
        <Input
          id={`${id}-${field}`}
          name={field}
          value={values[field]}
          onChange={set(field)}
          readOnly={sending}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-${field}-error` : undefined}
          className="h-10"
          {...extra}
        />
        {error && <FieldError id={`${id}-${field}-error`}>{error}</FieldError>}
      </Field>
    )
  }

  return (
    <section data-slot="contact-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "grid gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] @3xl:gap-16")}>
        <div className="flex flex-col gap-10">
          <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} align="start" />
          <dl className="flex max-w-sm flex-col">
            {needs.map((item) => (
              <div key={item.id} className="flex items-baseline justify-between gap-6 py-3 shadow-[0_1px_0_var(--border)]">
                <dt className={cn("text-label font-medium transition-colors duration-[220ms]", item.id === need.id ? "text-foreground" : "text-muted-foreground")}>{item.label}</dt>
                <dd className={cn("text-right text-label font-normal text-balance transition-colors duration-[220ms]", item.id === need.id ? "text-foreground" : "text-muted-foreground")}>Reply {item.reply}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="min-w-0 rounded-xl bg-stage p-2">
          <div className="rounded-lg bg-card p-4 @xl:p-6">
            {status.phase === "sent" ? (
              <Outcome height={height} title="Your message is with the team" action="Send another" onAction={restart}>
                {need.label} will reply {need.reply}, to <span className="font-medium wrap-anywhere text-foreground">{status.email}</span>.
              </Outcome>
            ) : status.phase === "answered" ? (
              <Outcome height={height} title="Good, that is sorted" action="Ask something else" onAction={restart}>
                Nothing was sent. If it comes back, write to us and we will look into it.
              </Outcome>
            ) : (
              <form ref={form} noValidate onSubmit={submit} className="flex flex-col gap-5">
                {needs.length > 1 && (
                  <fieldset disabled={sending} className="grid auto-cols-fr grid-flow-col gap-2">
                    <legend className="mb-2 text-ui font-medium">What do you need?</legend>
                    {needs.map((item) => (
                      <label
                        key={item.id}
                        className="press relative flex min-h-11 cursor-pointer flex-col items-center justify-center gap-2 rounded-md px-1 py-3 @md:items-start @md:px-3 text-ui font-medium text-ink-64 shadow-ring transition-[background-color,color,box-shadow,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint has-checked:bg-wash has-checked:text-foreground has-checked:shadow-[0_0_0_1.5px_var(--foreground)] has-focus-visible:shadow-focus motion-reduce:transition-none [&_svg]:size-[18px]"
                      >
                        <input type="radio" name="need" value={item.id} checked={item.id === need.id} onChange={set("need")} className="absolute inset-0 cursor-pointer appearance-none rounded-[inherit] opacity-0" />
                        {item.icon}
                        {item.label}
                      </label>
                    ))}
                  </fieldset>
                )}
                <div className="grid gap-5 @xl:grid-cols-2">
                  {text("name", "Name", { autoComplete: "name" })}
                  {text("email", "Work email", { type: "email", inputMode: "email", autoComplete: "email", spellCheck: false })}
                </div>
                {need.company && text("company", "Company, if you have one", { autoComplete: "organization" })}
                <Field data-invalid={!!errors.message || undefined}>
                  <FieldLabel htmlFor={`${id}-message`}>Message</FieldLabel>
                  <Textarea
                    id={`${id}-message`}
                    name="message"
                    value={values.message}
                    onChange={set("message")}
                    readOnly={sending}
                    placeholder={need.prompt}
                    aria-invalid={!!errors.message || undefined}
                    aria-describedby={errors.message ? `${id}-message-error` : undefined}
                    className="max-h-72 min-h-28"
                  />
                  {errors.message && <FieldError id={`${id}-message-error`}>{errors.message}</FieldError>}
                </Field>
                {need.answers && (
                  <Answers
                    answers={need.answers}
                    message={values.message}
                    onAnswered={(answer) => {
                      hold()
                      setStatus({ phase: "answered" })
                      onAnswered?.(answer)
                    }}
                  />
                )}
                {status.phase === "failed" && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-md bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] p-3 text-ui">
                    <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-destructive" />
                    <p className="min-w-0 flex-1 font-normal text-pretty">
                      <span className="font-medium">Not sent.</span> {status.reason} Your message is still here.
                    </p>
                    <CopyButton value={values.message} aria-label="Copy your message" className="-my-1" />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-caption text-muted-foreground">Reply {need.reply}</p>
                  <Button type="submit" size="lg" loading={sending} className="w-full @md:w-auto">
                    {status.phase === "failed" ? "Try again" : "Send message"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export { ContactSection, CONTACT_NEEDS }
export type { ContactSectionProps, ContactNeed, ContactAnswer, ContactValues }
