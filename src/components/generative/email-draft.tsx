"use client"

import * as React from "react"
import { ArrowUpIcon, MailIcon, MessageSquareIcon, PaperclipIcon, SendIcon, SparklesIcon, TriangleAlertIcon, Undo2Icon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ConfirmButton } from "@/components/ui/confirm-button"
import { ExpandableText } from "@/components/ui/expandable-text"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

/** "address" is an email address, or a handle or channel for a chat message. */
type EmailPerson = { name?: string; address: string }

/** Mirrors a compose tool output. */
type EmailMessage = {
  to: EmailPerson[]
  cc?: EmailPerson[]
  subject?: string
  body: string
  attachments?: { name: string; size?: string }[]
}

type EmailDraftStatus = "drafting" | "ready" | "rewriting" | "sending" | "sent" | "failed"

type EmailDraftProps = Omit<React.ComponentProps<typeof AnswerCard>, "children" | "onChange"> &
  AnswerCardStateProps & {
    message?: EmailMessage
    /** Every edit the person makes. Pass the message back in. */
    onChange?: (message: EmailMessage) => void
    /** Where the draft stands. Set the new body and "ready" together when a rewrite lands. */
    status?: EmailDraftStatus
    /** "message" drops the subject, the Cc line and the address checks. */
    kind?: "email" | "message"
    from?: string
    /** Your company and its email domain. People on any other domain are pointed out. */
    organization?: { name: string; domain: string }
    /** Your own checks, one sentence each. They ask for a second press before sending. */
    warnings?: string[]
    /** One press instructions for the model. */
    rewrites?: string[]
    /** "keep" holds the sentences the person wrote, for the model to leave alone. */
    onRewrite?: (instruction: string, keep: string[]) => void
    onAttach?: () => void
    onSend?: (message: EmailMessage) => void
    /** Pass it only while the message can still be taken back. */
    onUndo?: () => void
    /** Such as "Today, 9:42 AM". */
    sentAt?: string
    /** Why sending failed, in one sentence. */
    problem?: string
    actions?: React.ReactNode
  }

type Version = { body: string; subject?: string; written: string }
type Rewrite = { instruction: string; keep: string[]; other: Version; showing: "new" | "old" }

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// ponytail: English words only; pass your own sentence through warnings for other languages
const MENTIONS_FILE = /\b(attached|attachment|attaching|enclosed)\b/i
const BLANK = /\[[A-Z][^\]\n]{1,40}\]/i

const sentences = (text: string) => text.split(/(?<=[.?!])\s+|\n+/).map((part) => part.trim()).filter(Boolean)
const nameOf = (person: EmailPerson) => person.name ?? person.address
const isOutside = (person: EmailPerson, organization?: { domain: string }) =>
  organization !== undefined && person.address.includes("@") && !person.address.toLowerCase().endsWith(`@${organization.domain.toLowerCase()}`)

function parsePerson(text: string): EmailPerson {
  const match = /^(.*?)\s*<([^<>]+)>$/.exec(text)
  return match ? { name: match[1].replaceAll('"', "") || undefined, address: match[2] } : { address: text }
}

function recipientLabel(people: EmailPerson[]) {
  if (people.length === 1) return nameOf(people[0])
  return `${nameOf(people[0])} and ${people.length - 1} ${people.length === 2 ? "other" : "others"}`
}

const ROW = "flex min-h-10 min-w-0 items-start gap-2 border-b border-border px-3 py-1.5"
const ROW_LABEL = "flex h-7 shrink-0 items-center @sm/answer-card:w-13 text-ui font-medium text-muted-foreground"

type PeopleFieldProps = {
  id: string
  label: string
  people: EmailPerson[]
  kind: "email" | "message"
  organization?: { name: string; domain: string }
  readOnly: boolean
  typed: string
  onTyped: (text: string) => void
  onChange: (people: EmailPerson[]) => void
  children?: React.ReactNode
}

function PeopleField({ id, label, people, kind, organization, readOnly, typed, onTyped, onChange, children }: PeopleFieldProps) {
  const input = React.useRef<HTMLInputElement>(null)
  const [problem, setProblem] = React.useState(false)

  const add = (text: string) => {
    const parts = text.split(/[,;\n]+/).map((part) => part.trim()).filter(Boolean)
    const wrong = parts.filter((part) => kind === "email" && !ADDRESS.test(parsePerson(part).address))
    const known = new Set(people.map((person) => person.address.toLowerCase()))
    const right = parts.filter((part) => !wrong.includes(part)).map(parsePerson).filter((person) => !known.has(person.address.toLowerCase()))
    if (right.length > 0) onChange([...people, ...right])
    onTyped(wrong.join(", "))
    setProblem(wrong.length > 0)
  }

  return (
    <div className={ROW}>
      <label htmlFor={id} className={ROW_LABEL}>{label}</label>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        {people.map((person) => {
          const outside = isOutside(person, organization)
          return (
            <span
              key={person.address}
              title={person.address}
              className={cn("flex min-h-7 max-w-full min-w-0 items-center gap-1.5 rounded-[14px] bg-wash ps-2.5 text-ui font-medium", readOnly ? "pe-2.5" : "pe-0.5")}
            >
              <span className="min-w-0 truncate">{nameOf(person)}</span>
              {outside && <span className="hidden shrink-0 text-caption @xs/answer-card:inline text-muted-foreground">outside</span>}
              {/* The model picks the name, so with no company to check against the address itself has to show. */}
              {kind === "email" && !organization && person.name && <span className="min-w-0 text-caption wrap-anywhere text-muted-foreground">{person.address}</span>}
              {!readOnly && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${nameOf(person)} from ${label}`}
                  className="text-ink-3 hover:text-foreground"
                  onClick={() => {
                    onChange(people.filter((other) => other !== person))
                    input.current?.focus()
                  }}
                >
                  <XIcon aria-hidden />
                </Button>
              )}
            </span>
          )
        })}
        <input
          ref={input}
          id={id}
          type="text"
          inputMode={kind === "email" ? "email" : "text"}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          readOnly={readOnly}
          value={typed}
          placeholder={people.length > 0 ? undefined : kind === "email" ? "name@company.com" : "A person or a channel"}
          aria-invalid={problem || undefined}
          aria-describedby={problem ? `${id}-problem` : undefined}
          onChange={(event) => {
            setProblem(false)
            if (/[,;]$/.test(event.target.value)) add(event.target.value)
            else onTyped(event.target.value)
          }}
          onBlur={() => typed && add(typed)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Enter" && typed) {
              event.preventDefault()
              add(typed)
            } else if (event.key === "Backspace" && !typed && people.length > 0 && !readOnly) onChange(people.slice(0, -1))
          }}
          className={cn(
            "h-7 w-0 flex-1 rounded-xs bg-transparent px-1 text-title font-normal outline-none placeholder:text-muted-foreground read-only:hidden md:text-ui pointer-coarse:h-9",
            // Takes a line of its own only once someone types, so a full row does not keep an empty one below it.
            typed || people.length === 0 ? "min-w-36" : "min-w-4"
          )}
        />
        {problem && <p id={`${id}-problem`} role="alert" className="w-full px-1 text-caption font-medium text-destructive-ink">This is not a full email address yet.</p>}
      </div>
      {children}
    </div>
  )
}

type Check = { text: string; severe: boolean; action?: React.ReactNode }

function Checks({ checks }: { checks: Check[] }) {
  if (checks.length === 0) return null
  return (
    <ul aria-label="Before you send" className="flex flex-col gap-1.5">
      {checks.map((check) => (
        <li key={check.text} className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-1 text-ui font-normal animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
          <span className="flex min-w-0 flex-1 basis-48 items-start gap-1.5">
            <TriangleAlertIcon aria-hidden className={cn("mt-px size-3.5 shrink-0", check.severe ? "text-warn" : "text-ink-3")} />
            <span className="min-w-0 text-pretty wrap-anywhere">{check.text}</span>
          </span>
          {check.action}
        </li>
      ))}
    </ul>
  )
}

function DraftSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-sm p-3 shadow-ring-inset">
      {["w-40", "w-56", "w-full", "w-full", "w-2/3"].map((width, i) => (
        <Skeleton key={i} className={cn("h-3.5 max-w-full rounded-full", width)} />
      ))}
    </div>
  )
}

function EmailDraft({
  message,
  onChange,
  status = "ready",
  kind = "email",
  from,
  organization,
  warnings = [],
  rewrites = ["Shorter", "Warmer", "More direct"],
  onRewrite,
  onAttach,
  onSend,
  onUndo,
  sentAt,
  problem,
  actions,
  state = "ready",
  ...props
}: EmailDraftProps) {
  const id = React.useId()
  const body = React.useRef<HTMLDivElement>(null)
  const [typed, setTyped] = React.useState({ to: "", cc: "" })
  const [ccOpen, setCcOpen] = React.useState(false)
  const [ask, setAsk] = React.useState("")
  // What the model wrote last, so the person's own sentences can be told apart from it.
  const [written, setWritten] = React.useState(message?.body ?? "")
  const [rewrite, setRewrite] = React.useState<Rewrite>()
  const [seen, setSeen] = React.useState(status)
  if (seen !== status) {
    setSeen(status)
    if (status === "ready" && (seen === "drafting" || seen === "rewriting")) setWritten(message?.body ?? "")
  }

  // Sending and undoing take the pressed button away, and the focus with it.
  const before = React.useRef(status)
  React.useEffect(() => {
    if (before.current === status) return
    before.current = status
    if (status !== "sending" && status !== "drafting" && document.activeElement === document.body) {
      const next = body.current?.closest("section")?.querySelector<HTMLElement>("[data-next-focus]")
      ;(next?.querySelector("button") ?? next)?.focus({ preventScroll: true })
    }
  }, [status])

  const working = status === "drafting" || status === "rewriting"
  const locked = working || status === "sending"
  const people = message ? [...message.to, ...(message.cc ?? [])] : []
  const own = message && !working ? sentences(message.body).filter((part) => !written.includes(part)) : []
  const dropped = rewrite?.showing === "new" && !working && message ? rewrite.keep.filter((part) => !message.body.includes(part)) : []
  const edit = (next: Partial<EmailMessage>) => message && onChange?.({ ...message, ...next })

  const requestRewrite = (instruction: string) => {
    if (!message || locked) return
    setRewrite({ instruction, keep: own, other: { body: message.body, subject: message.subject, written }, showing: "new" })
    setAsk("")
    onRewrite?.(instruction, own)
  }
  const swap = () => {
    if (!message || !rewrite) return
    setRewrite({ ...rewrite, other: { body: message.body, subject: message.subject, written }, showing: rewrite.showing === "new" ? "old" : "new" })
    setWritten(rewrite.other.written)
    edit({ body: rewrite.other.body, subject: rewrite.other.subject })
  }

  const fileMissing = message !== undefined && MENTIONS_FILE.test(message.body) && !message.attachments?.length
  const checks: Check[] = []
  if (message && !working) {
    const unfinished = typed.to || typed.cc
    const blank = BLANK.exec(message.body)?.[0]
    const outside = kind === "email" ? people.filter((person) => isOutside(person, organization)) : []
    if (unfinished) checks.push({ severe: true, text: `“${unfinished}” is not a full address, so it will not get this.` })
    if (blank) checks.push({ severe: true, text: `${blank} still needs a real value.` })
    if (fileMissing) {
      checks.push({
        severe: true,
        text: "The text mentions an attachment, but nothing is attached.",
        action: onAttach && (
          <Button type="button" variant="secondary" size="xs" onClick={onAttach}>
            <PaperclipIcon data-icon="inline-start" aria-hidden />
            Attach a file
          </Button>
        ),
      })
    }
    checks.push(...warnings.map((text) => ({ severe: true, text })))
    if (outside.length > 0 && organization) {
      checks.push({ severe: false, text: `${outside.map((person) => (person.name ? `${person.name} (${person.address})` : person.address)).join(", ")} ${outside.length === 1 ? "is" : "are"} outside ${organization.name}.` })
    }
  }

  const noun = kind === "email" ? "Email" : "Message"
  const send = () => message && onSend?.(message)
  const sendLabel = people.length === 1 ? `Send to ${people[0].name?.split(" ")[0] ?? people[0].address}` : `Send to ${people.length} people`
  const sent = status === "sent" && message !== undefined
  const Icon = kind === "email" ? MailIcon : MessageSquareIcon
  const announce =
    status === "drafting" ? `Writing the ${noun.toLowerCase()}`
    : status === "rewriting" ? "Rewriting"
    : status === "sending" ? "Sending"
    : sent ? `Sent to ${people.map(nameOf).join(", ")}`
    : seen === "ready" && rewrite?.showing === "new" ? "The rewrite is ready"
    : ""

  return (
    <AnswerCard state={message || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={sent ? <StatusIcon status="done" /> : <Icon />}
        title={sent && people.length > 0 ? `Sent to ${recipientLabel(people)}` : kind === "email" ? "Email draft" : "Message draft"}
        source={sent ? sentAt : status === "drafting" ? "Writing it now" : from ? `From ${from}` : "Nothing is sent until you press Send"}
        action={
          sent && onUndo ? (
            <Button type="button" data-next-focus variant="secondary" size="sm" onClick={onUndo}>
              <Undo2Icon data-icon="inline-start" aria-hidden />
              Undo
            </Button>
          ) : undefined
        }
      />
      <AnswerCardBody skeleton={<DraftSkeleton />} className="gap-3">
        <span role="status" className="sr-only">{announce}</span>
        <div ref={body} className="contents">
          {sent && (
            <div data-next-focus={onUndo ? undefined : ""} tabIndex={-1} className="flex min-w-0 flex-col gap-2 rounded-sm bg-wash-faint p-3 outline-none">
              <p className="text-caption font-medium wrap-anywhere text-muted-foreground">To {people.map((person) => (person.name ? `${person.name} (${person.address})` : person.address)).join(", ")}</p>
              {message.subject && <p className="text-label font-medium wrap-anywhere">{message.subject}</p>}
              <ExpandableText lines={3} className="text-ui/5 font-normal whitespace-pre-wrap text-ink-2">{message.body}</ExpandableText>
            </div>
          )}
          {message && !sent && (
            <>
              <div className="flex min-w-0 flex-col rounded-sm shadow-ring-inset transition-shadow duration-[160ms] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
                <PeopleField
                  id={`${id}-to`}
                  label="To"
                  kind={kind}
                  people={message.to}
                  organization={kind === "email" ? organization : undefined}
                  readOnly={locked}
                  typed={typed.to}
                  onTyped={(to) => setTyped((all) => ({ ...all, to }))}
                  onChange={(to) => edit({ to })}
                >
                  {kind === "email" && !ccOpen && !message.cc?.length && !locked && (
                    <Button type="button" variant="ghost" size="sm" className="-me-1.5 px-2 text-muted-foreground" onClick={() => setCcOpen(true)}>
                      Cc
                    </Button>
                  )}
                </PeopleField>
                {kind === "email" && (ccOpen || Boolean(message.cc?.length)) && (
                  <PeopleField
                    id={`${id}-cc`}
                    label="Cc"
                    kind={kind}
                    people={message.cc ?? []}
                    organization={organization}
                    readOnly={locked}
                    typed={typed.cc}
                    onTyped={(cc) => setTyped((all) => ({ ...all, cc }))}
                    onChange={(cc) => edit({ cc })}
                  />
                )}
                {kind === "email" && (
                  <div className={ROW}>
                    <label htmlFor={`${id}-subject`} className={ROW_LABEL}>Subject</label>
                    <Textarea
                      id={`${id}-subject`}
                      rows={1}
                      value={message.subject ?? ""}
                      readOnly={locked}
                      onChange={(event) => edit({ subject: event.target.value.replace(/\s*\n\s*/g, " ") })}
                      onKeyDown={(event) => event.key === "Enter" && !event.nativeEvent.isComposing && event.preventDefault()}
                      className="min-h-7 flex-1 resize-none rounded-xs px-1 py-[calc((1.75rem-1lh)/2)] text-title font-medium shadow-none hover:bg-transparent focus-visible:shadow-none md:text-ui"
                    />
                  </div>
                )}
                <Textarea
                  aria-label={`${noun} text`}
                  value={message.body}
                  readOnly={locked}
                  aria-busy={working || undefined}
                  onChange={(event) => edit({ body: event.target.value })}
                  className={cn(
                    "min-h-28 resize-none px-3 py-3 text-title/6 font-normal shadow-none transition-opacity duration-[220ms] hover:bg-transparent focus-visible:shadow-none md:text-prose",
                    status === "rewriting" && "opacity-50"
                  )}
                />
                {(Boolean(message.attachments?.length) || (onAttach && !locked && !fileMissing)) && (
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 px-3 pb-3">
                    {message.attachments?.map((file) => (
                      <span key={file.name} className={cn("flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-wash ps-2.5 text-ui font-medium", locked ? "pe-2.5" : "pe-0.5")}>
                        <PaperclipIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                        <span className="min-w-0 truncate">{file.name}</span>
                        {file.size && <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{file.size}</span>}
                        {!locked && (
                          <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remove ${file.name}`} className="text-ink-3 hover:text-foreground" onClick={() => edit({ attachments: message.attachments?.filter((other) => other !== file) })}>
                            <XIcon aria-hidden />
                          </Button>
                        )}
                      </span>
                    ))}
                    {onAttach && !locked && !fileMissing && (
                      <Button type="button" variant="ghost" size="sm" className="-ms-2 text-muted-foreground first:-ms-2.5" onClick={onAttach}>
                        <PaperclipIcon data-icon="inline-start" aria-hidden />
                        Attach
                      </Button>
                    )}
                  </div>
                )}
              </div>
              {onRewrite && status !== "drafting" && (
                <div className="flex min-w-0 flex-col gap-2">
                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (ask.trim()) requestRewrite(ask.trim())
                    }}
                    className="flex min-w-0 flex-wrap items-center gap-1.5"
                  >
                    {rewrites.map((instruction) => (
                      <Button key={instruction} type="button" variant="outline" size="sm" aria-disabled={locked || undefined} className="aria-disabled:opacity-50" onClick={() => requestRewrite(instruction)}>
                        {instruction}
                      </Button>
                    ))}
                    <InputGroup className="h-7 min-w-40 flex-1 rounded-full pointer-coarse:h-9">
                      <InputGroupAddon className="ps-2.5"><SparklesIcon aria-hidden className="size-3.5" /></InputGroupAddon>
                      <InputGroupInput aria-label="Ask for a change" placeholder="Ask for a change" value={ask} readOnly={locked} onChange={(event) => setAsk(event.target.value)} className="h-7 md:text-ui" />
                      {ask.trim() && (
                        <InputGroupAddon align="inline-end" className="pe-0.5!">
                          <InputGroupButton type="submit" size="icon-xs" aria-label="Rewrite"><ArrowUpIcon aria-hidden /></InputGroupButton>
                        </InputGroupAddon>
                      )}
                    </InputGroup>
                  </form>
                  {status === "rewriting" ? (
                    <p className="flex items-center gap-1.5 text-ui font-medium text-muted-foreground">
                      <StatusIcon aria-hidden status="running" className="size-3.5" />
                      Rewriting{rewrite && `: ${rewrite.instruction.toLowerCase()}`}
                    </p>
                  ) : rewrite ? (
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-ui font-normal">
                      <p className="min-w-0 flex-1 basis-48 text-pretty">
                        {rewrite.showing === "old" ? (
                          "This is your version from before the rewrite."
                        ) : dropped.length > 0 ? (
                          <><span className="font-medium">The rewrite left out a line you wrote:</span> “{dropped[0]}”</>
                        ) : rewrite.keep.length > 0 ? (
                          `Rewritten: ${rewrite.instruction.toLowerCase()}. ${rewrite.keep.length === 1 ? "The line you wrote is" : `The ${rewrite.keep.length} lines you wrote are`} still there.`
                        ) : (
                          `Rewritten: ${rewrite.instruction.toLowerCase()}.`
                        )}
                      </p>
                      <Button type="button" variant="secondary" size="xs" onClick={swap}>
                        {rewrite.showing === "new" ? "Go back" : "Use the rewrite"}
                      </Button>
                    </div>
                  ) : own.length > 0 ? (
                    <p className="text-caption font-medium text-muted-foreground">A rewrite is asked to keep the {own.length === 1 ? "line" : `${own.length} lines`} you wrote.</p>
                  ) : null}
                </div>
              )}
              <Checks checks={checks} />
              {status === "failed" && (
                <p role="alert" className="flex items-start gap-1.5 text-ui font-medium">
                  <StatusIcon aria-hidden status="failed" className="mt-px size-3.5" />
                  <span className="min-w-0">It was not sent. {problem}</span>
                </p>
              )}
            </>
          )}
        </div>
      </AnswerCardBody>
      {!sent && (
        <AnswerCardFooter>
          <span data-next-focus className="contents">
            {people.length === 0 && message && !working ? (
              <AnswerCardAction variant="default" onClick={() => document.getElementById(`${id}-to`)?.focus()}>Add who it goes to</AnswerCardAction>
            ) : checks.some((check) => check.severe) && status !== "sending" ? (
              <ConfirmButton variant="default" size="sm" labels={{ confirm: "Send it anyway" }} onConfirm={send}>
                {sendLabel}
              </ConfirmButton>
            ) : (
              <AnswerCardAction variant="default" loading={status === "sending"} disabled={working || !message?.body.trim()} onClick={send}>
                <SendIcon data-icon="inline-start" aria-hidden />
                {people.length === 0 ? "Send" : status === "failed" ? "Try again" : sendLabel}
              </AnswerCardAction>
            )}
          </span>
          {actions}
        </AnswerCardFooter>
      )}
    </AnswerCard>
  )
}

export { EmailDraft }
export type { EmailDraftProps, EmailDraftStatus, EmailMessage, EmailPerson }
