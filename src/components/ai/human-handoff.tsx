"use client"

import * as React from "react"
import { CornerDownRightIcon, MailIcon, PencilIcon, UserRoundIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { RunCard, RunCardFooter, RunCardHead, type RunCardProps } from "@/components/ai/run-card"

type HandoffPerson = { name: string; role?: string; avatar?: string }

type HandoffState =
  /** The agent suggests a person. Nobody has been asked yet. */
  | { type: "offered" }
  /** wait is how long it usually takes, already formatted, such as "4 min". */
  | { type: "waiting"; position: number; wait?: string }
  /** Nobody can answer now. back says when, such as "tomorrow at 9 AM". */
  | { type: "closed"; back?: string }
  | { type: "email"; address: string; by?: string }
  | { type: "joining"; person: HandoffPerson }
  | { type: "active"; person: HandoffPerson }
  /** note is what the person told the agent when they left. */
  | { type: "returned"; person: HandoffPerson; note?: string }

type HandoffSummary = {
  text: string
  /** The customer changed it. Both sides show that. */
  corrected?: boolean
}

type HumanHandoffProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  /** Which end of the chat this card is for. Both read the same state. */
  side?: "customer" | "staff"
  state: HandoffState
  customer: HandoffPerson
  /** Why the agent hands over. */
  reason: string
  /** What the person will read before they say a word. */
  summary: HandoffSummary
  /** What the agent already tried, so nobody asks for it again. Staff only. */
  tried?: string[]
  onSummaryChange?: (text: string) => void
  onRequest?: () => void
  /** Stay with the agent, or leave the line. */
  onCancel?: () => void
  /** Reply by email instead. Offered while waiting and when nobody is there. */
  onEmail?: (address: string) => void
  /** Prefills the email field. */
  email?: string
  /** Staff: what your team calls the agent, such as "the assistant". Starts with a lowercase letter unless it is a name. */
  agentName?: string
  /** Staff: join the chat. */
  onTake?: () => void
  /** Staff: give the chat back to the agent, with a note for it. */
  onReturn?: (note: string) => void
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

const first = (name: string) => name.split(/\s+/)[0]

const ordinal = (n: number) => {
  const tens = n % 100
  return `${n}${tens > 10 && tens < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`
}

function Face({ person }: { person: HandoffPerson }) {
  return (
    <Avatar aria-hidden className="size-9 shrink-0">
      {person.avatar && <AvatarImage src={person.avatar} alt="" />}
      <AvatarFallback>{initials(person.name)}</AvatarFallback>
    </Avatar>
  )
}

type Head = { icon: React.ReactNode; title: string; detail?: string; person?: HandoffPerson }

function customerHead(state: HandoffState, reason: string): Head {
  switch (state.type) {
    case "offered":
      return { icon: <UserRoundIcon aria-hidden className="size-4 text-ink-3" />, title: "Talk to a person?", detail: reason }
    case "waiting":
      return {
        icon: <StatusIcon aria-hidden status="queued" />,
        title: state.position === 1 ? "You are next" : `You are ${ordinal(state.position)} in line`,
        detail: `${state.wait ? `Usually about ${state.wait}. ` : ""}You can leave this open and keep typing.`,
      }
    case "closed":
      return { icon: <StatusIcon aria-hidden status="skipped" />, title: "Nobody is here right now", detail: state.back ? `The team is back ${state.back}.` : "Leave an address and the team will write to you." }
    case "email":
      return { icon: <StatusIcon aria-hidden status="done" />, title: "The team will email you", detail: `To ${state.address}${state.by ? `, by ${state.by}` : ""}.` }
    case "joining":
      return { icon: <StatusIcon aria-hidden status="running" />, title: `${first(state.person.name)} is joining`, detail: "Reading the summary now.", person: state.person }
    case "active":
      return { icon: <StatusIcon aria-hidden status="done" />, title: `You are talking to ${state.person.name}`, detail: state.person.role, person: state.person }
    case "returned":
      return { icon: <CornerDownRightIcon aria-hidden className="size-4 text-ink-3" />, title: "You are back with the assistant", detail: `${first(state.person.name)} left the chat.` }
  }
}

function staffHead(state: HandoffState, customer: HandoffPerson, reason: string, agent: string): Head {
  const Agent = agent.charAt(0).toUpperCase() + agent.slice(1)
  switch (state.type) {
    case "offered":
      return { icon: <UserRoundIcon aria-hidden className="size-4 text-ink-3" />, title: `${customer.name} may ask for you`, detail: reason }
    case "waiting":
      return { icon: <StatusIcon aria-hidden status="waiting" />, title: `${customer.name} is waiting`, detail: reason, person: customer }
    case "closed":
      return { icon: <StatusIcon aria-hidden status="skipped" />, title: "Outside your hours", detail: `${customer.name} was told${state.back ? ` you are back ${state.back}` : " that nobody is here"}.` }
    case "email":
      return { icon: <MailIcon aria-hidden className="size-4 text-ink-3" />, title: `${customer.name} wants an email`, detail: `${state.address}${state.by ? `, promised by ${state.by}` : ""}`, person: customer }
    case "joining":
      return { icon: <StatusIcon aria-hidden status="running" />, title: "Joining the chat", detail: `${Agent} stops writing to ${first(customer.name)} now.`, person: customer }
    case "active":
      return { icon: <StatusIcon aria-hidden status="done" />, title: `You are talking to ${customer.name}`, detail: `${Agent} stays quiet until you hand back.`, person: customer }
    case "returned":
      return { icon: <CornerDownRightIcon aria-hidden className="size-4 text-ink-3" />, title: `Back with ${agent}`, detail: state.note ? `Your note: ${state.note}` : "You left no note." }
  }
}

type FormProps = { label: string; hint?: string; defaultValue: string; send: string; required?: boolean; onSend: (text: string) => void; onClose: () => void }

function WriteForm({ label, hint, defaultValue, send, required, onSend, onClose }: FormProps) {
  const id = React.useId()
  const field = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState(defaultValue)
  React.useEffect(() => {
    const node = field.current
    node?.focus({ preventScroll: true })
    node?.setSelectionRange(node.value.length, node.value.length)
  }, [])
  return (
    <form
      className="mx-2 mt-1"
      onSubmit={(event) => {
        event.preventDefault()
        onSend(text.trim())
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return
        event.stopPropagation()
        onClose()
      }}
    >
      <label htmlFor={id} className="text-caption text-muted-foreground">
        {label}
      </label>
      <Textarea ref={field} id={id} rows={3} value={text} aria-describedby={hint ? `${id}-hint` : undefined} className="mt-1.5 min-h-20 resize-none md:text-ui" onChange={(event) => setText(event.target.value)} />
      {hint && (
        <p id={`${id}-hint`} className="pt-1.5 text-caption font-normal text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2 pb-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={required && !text.trim()}>
          {send}
        </Button>
      </div>
    </form>
  )
}

function EmailForm({ defaultValue, onSend, onClose }: { defaultValue: string; onSend: (address: string) => void; onClose?: () => void }) {
  const id = React.useId()
  const field = React.useRef<HTMLInputElement>(null)
  // Only when the person asked for the field. A closed desk shows it from the start, and must not take the focus.
  const asked = onClose !== undefined
  React.useEffect(() => {
    if (asked) field.current?.focus({ preventScroll: true })
  }, [asked])
  return (
    <form
      className="flex flex-col gap-1.5 px-2 pt-3 pb-2"
      onSubmit={(event) => {
        event.preventDefault()
        onSend(String(new FormData(event.currentTarget).get("email")).trim())
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !onClose) return
        event.stopPropagation()
        onClose()
      }}
    >
      <label htmlFor={id} className="text-caption text-muted-foreground">
        Reply to me at
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Input ref={field} id={id} name="email" type="email" required autoComplete="email" defaultValue={defaultValue} placeholder="you@example.com" className="h-8 min-w-40 flex-1 md:text-ui pointer-coarse:h-11" />
        <span className="ml-auto flex gap-2">
          {onClose && (
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm">
            Email me
          </Button>
        </span>
      </div>
    </form>
  )
}

function HumanHandoff({
  side = "customer",
  state,
  customer,
  reason,
  summary,
  tried = [],
  onSummaryChange,
  onRequest,
  onCancel,
  onEmail,
  email = "",
  agentName = "the agent",
  onTake,
  onReturn,
  className,
  ...props
}: HumanHandoffProps) {
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const [form, setForm] = React.useState<"summary" | "email" | "return" | null>(null)
  const staff = side === "staff"
  const head = staff ? staffHead(state, customer, reason, agentName) : customerHead(state, reason)

  const pending = state.type === "offered" || state.type === "waiting" || state.type === "closed"
  const reads = pending || state.type === "joining" || (staff && (state.type === "active" || state.type === "email"))
  // Once somebody has joined, an open form would edit something nobody reads any more.
  const open = (form === "return" ? state.type === "active" : pending) ? form : null
  const canEdit = !staff && pending && onSummaryChange

  const closeForm = () => {
    const from = form
    setForm(null)
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-opens=${from}]`)?.focus({ preventScroll: true }))
  }

  return (
    <RunCard
      data-slot="human-handoff"
      data-side={side}
      data-state={state.type}
      aria-label={staff ? `Handoff from ${customer.name}` : "Talk to a person"}
      morph
      announce={[head.title, head.detail].filter(Boolean).join(". ")}
      className={className}
      {...props}
    >
      <div ref={root} className="contents">
        {head.person ? (
          <div className="flex min-h-11 min-w-0 items-center gap-3 px-2 py-1.5">
            <span className="relative">
              <Face person={head.person} />
              <span className="absolute -right-1 -bottom-1 flex rounded-full bg-card p-0.5 [&_svg]:size-3.5">{head.icon}</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-label font-medium wrap-break-word">{head.title}</p>
              {head.detail && <p className="mt-0.5 text-ui font-normal text-pretty wrap-break-word text-muted-foreground">{head.detail}</p>}
            </div>
          </div>
        ) : (
          <RunCardHead icon={head.icon} title={head.title} detail={head.detail} />
        )}

        {reads && open !== "summary" && (
          <section aria-labelledby={`${id}-summary`} className="mx-2 mt-1 rounded-sm bg-wash-faint px-3 py-2.5 last:mb-2">
            <div className="flex min-h-7 items-center justify-between gap-2">
              <h3 id={`${id}-summary`} className="text-caption font-medium text-muted-foreground">
                {staff ? `Summary from ${agentName}` : state.type === "joining" ? `What ${first(state.person.name)} is reading` : "What they will read"}
              </h3>
              {canEdit && (
                <Button variant="ghost" size="sm" data-opens="summary" className="-mr-2" onClick={() => setForm("summary")}>
                  <PencilIcon aria-hidden data-icon="inline-start" />
                  Correct it
                </Button>
              )}
            </div>
            <p className="text-ui/5 font-normal text-pretty wrap-break-word whitespace-pre-line">{summary.text}</p>
            {summary.corrected && <p className="pt-1.5 text-caption text-muted-foreground">{staff ? `Corrected by ${first(customer.name)}` : "With your correction"}</p>}
            {staff && tried.length > 0 && (
              <>
                <h3 id={`${id}-tried`} className="pt-3 pb-1 text-caption font-medium text-muted-foreground">
                  Already tried
                </h3>
                <ul aria-labelledby={`${id}-tried`} className="flex flex-col gap-1">
                  {tried.map((step) => (
                    <li key={step} className="flex min-w-0 items-start gap-2 text-ui font-normal">
                      <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-ink-3" />
                      <span className="min-w-0 wrap-break-word">{step}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
        {open === "summary" && onSummaryChange && (
          <WriteForm
            label="What they will read"
            defaultValue={summary.text}
            send="Save"
            required
            onClose={closeForm}
            onSend={(text) => {
              closeForm()
              if (text !== summary.text) onSummaryChange(text)
            }}
          />
        )}
        {open === "return" && onReturn && (
          <WriteForm
            label={`Note for ${agentName}`}
            hint="It reads this before it writes again."
            defaultValue=""
            send="Hand back"
            onClose={closeForm}
            onSend={(note) => {
              setForm(null)
              onReturn(note)
            }}
          />
        )}

        {!staff && onEmail && (state.type === "closed" || open === "email") && open !== "summary" && (
          <EmailForm
            defaultValue={email}
            onClose={open === "email" ? closeForm : undefined}
            onSend={(address) => {
              setForm(null)
              onEmail(address)
            }}
          />
        )}

        {!staff && open === null && (state.type === "offered" || state.type === "waiting") && (
          <RunCardFooter>
            {onCancel && (
              <Button variant="ghost" size="sm" onClick={onCancel}>
                {state.type === "offered" ? "Not now" : "Leave the line"}
              </Button>
            )}
            {state.type === "waiting" && onEmail && (
              <Button variant="secondary" size="sm" data-opens="email" onClick={() => setForm("email")}>
                Email me instead
              </Button>
            )}
            {state.type === "offered" && onRequest && (
              <Button size="sm" onClick={onRequest}>
                Get a person
              </Button>
            )}
          </RunCardFooter>
        )}
        {staff && state.type === "waiting" && onTake && (
          <RunCardFooter>
            <Button size="sm" onClick={onTake}>
              Take over
            </Button>
          </RunCardFooter>
        )}
        {staff && state.type === "active" && open === null && onReturn && (
          <RunCardFooter>
            <Button variant="secondary" size="sm" data-opens="return" onClick={() => setForm("return")}>
              Hand back
            </Button>
          </RunCardFooter>
        )}
      </div>
    </RunCard>
  )
}

export { HumanHandoff }
export type { HumanHandoffProps, HandoffState, HandoffPerson, HandoffSummary }
