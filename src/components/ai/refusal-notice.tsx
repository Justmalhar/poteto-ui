"use client"

import * as React from "react"
import { ArrowRightIcon, BotIcon, BuildingIcon, CheckIcon, MinusIcon, ScaleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { RunCard, RunCardFooter, RunCardHead, type RunCardProps } from "@/components/ai/run-card"

/** Who drew the line. It decides whom the person can ask. */
type RefusalLimit = {
  by: "assistant" | "workspace" | "law"
  /** The workspace, or the law, by name. */
  name?: string
  /** The rule in its own words. */
  rule?: string
}

type RefusalState =
  | { type: "refused" }
  /** Part of the question was answered above this notice. */
  | { type: "partial"; answered: string[]; left: string[] }
  /** Fine once the person has proved something, such as their age. */
  | { type: "verify"; label: string }
  /** Somebody was asked to look at it. */
  | { type: "appealed"; to: string }
  | { type: "allowed"; by: string }
  | { type: "declined"; by: string; note?: string }

type RefusalAlternative = { id: string; label: string; detail?: string }

type RefusalNoticeProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  state: RefusalState
  limit: RefusalLimit
  /** Why, in one or two plain sentences. */
  reason: string
  /** The closest things that work. Each starts with a verb. */
  alternatives?: RefusalAlternative[]
  onChoose?: (id: string) => void
  /** Offers a way to object. Gets the note, which may be empty. */
  onAppeal?: (note: string) => void
  onVerify?: () => void
  /** Ask the first question again, once it is allowed. */
  onRetry?: () => void
}

const LIMITS = {
  assistant: { icon: BotIcon, title: "The assistant will not do this", appeal: "Report a mistake", prompt: "What did it get wrong?", send: "Send report" },
  workspace: { icon: BuildingIcon, title: "Not allowed in this workspace", appeal: "Ask for access", prompt: "Why do you need this?", send: "Send request" },
  law: { icon: ScaleIcon, title: "The law does not allow this", appeal: "Ask for a review", prompt: "What should we look at?", send: "Send request" },
}

const SET_BY = { assistant: "Set by the assistant's maker", workspace: "Set by your workspace", law: "Set by law" }

function headOf(state: RefusalState, limit: RefusalLimit, reason: string) {
  const { icon: Icon, title } = LIMITS[limit.by]
  const icon = <Icon aria-hidden className="size-4 text-ink-3" />
  switch (state.type) {
    case "refused":
      return { icon, title, detail: reason }
    case "partial":
      return { icon, title: "Only part of this was answered", detail: reason }
    case "verify":
      return { icon: <StatusIcon aria-hidden status="waiting" />, title: "One check first", detail: reason }
    case "appealed":
      return { icon: <StatusIcon aria-hidden status="queued" />, title: `Sent to ${state.to}`, detail: "The answer will show up here. You can carry on in the meantime." }
    case "allowed":
      return { icon: <StatusIcon aria-hidden status="done" />, title: `${state.by} allowed this`, detail: "You can ask again now." }
    case "declined":
      return { icon, title: `${state.by} said no`, detail: state.note ?? reason }
  }
}

function PartList({ label, items, done }: { label: string; items: string[]; done?: boolean }) {
  const id = React.useId()
  const Icon = done ? CheckIcon : MinusIcon
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p id={id} className="text-caption text-muted-foreground">
        {label}
      </p>
      <ul aria-labelledby={id} className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item} className="flex min-w-0 items-start gap-2 text-ui font-normal">
            <Icon aria-hidden className={`mt-0.5 size-3.5 shrink-0 ${done ? "text-ok" : "text-ink-3"}`} />
            <span className="min-w-0 wrap-break-word">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RefusalNotice({ state, limit, reason, alternatives = [], onChoose, onAppeal, onVerify, onRetry, className, ...props }: RefusalNoticeProps) {
  const id = React.useId()
  const [writing, setWriting] = React.useState(false)
  const [note, setNote] = React.useState("")
  const field = React.useRef<HTMLTextAreaElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const moved = React.useRef(false)
  const words = LIMITS[limit.by]
  const { icon, title, detail } = headOf(state, limit, reason)
  const open = state.type === "refused" || state.type === "partial" || state.type === "verify"
  const asking = writing && open
  const source = limit.name ? (limit.by === "law" ? limit.name : `Set by ${limit.name}`) : SET_BY[limit.by]

  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    ;(writing ? field : trigger).current?.focus({ preventScroll: true })
  }, [writing])

  const write = (next: boolean) => {
    moved.current = true
    setWriting(next)
  }

  return (
    <RunCard data-slot="refusal-notice" data-state={state.type} aria-label={title} morph announce={`${title}. ${detail}`} className={className} {...props}>
      <RunCardHead icon={icon} title={title} detail={detail} />
      {state.type === "partial" && (
        <div className="grid gap-x-4 gap-y-3 px-2 pt-2 pb-1 @sm:grid-cols-2 @sm:pl-8.5">
          <PartList done label="Answered above" items={state.answered} />
          <PartList label="Left out" items={state.left} />
        </div>
      )}
      {open && (
        <div className="mx-2 mt-2 last:mb-2 rounded-sm bg-wash-faint px-3 py-2.5 @sm:ml-8.5">
          <p className="text-caption text-muted-foreground">{source}</p>
          {limit.rule && <p className="mt-0.5 text-ui font-normal text-pretty wrap-break-word">{limit.rule}</p>}
        </div>
      )}
      {alternatives.length > 0 && onChoose && state.type !== "allowed" && !asking && (
        <div className="pt-3">
          <p id={`${id}-instead`} className="px-2 pb-1 text-caption text-muted-foreground @sm:pl-8.5">
            This works instead
          </p>
          <ul aria-labelledby={`${id}-instead`} className="flex flex-col @sm:pl-6.5">
            {alternatives.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onChoose(item.id)}
                  className="group/item flex min-h-11 w-full min-w-0 items-center gap-3 rounded-sm px-2 py-1.5 text-left outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash focus-visible:shadow-focus motion-safe:active:scale-[0.98] motion-reduce:transition-colors"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-ui font-medium wrap-break-word">{item.label}</span>
                    {item.detail && <span className="mt-0.5 block text-caption font-normal text-pretty text-muted-foreground">{item.detail}</span>}
                  </span>
                  <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-ink-3 transition-colors duration-[160ms] group-hover/item:text-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {asking && onAppeal && (
        <form
          className="px-2 pt-3 @sm:pl-8.5"
          onSubmit={(event) => {
            event.preventDefault()
            setWriting(false)
            onAppeal(note.trim())
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return
            event.stopPropagation()
            write(false)
          }}
        >
          <label htmlFor={`${id}-note`} className="text-ui font-medium">
            {words.prompt}
          </label>
          <Textarea ref={field} id={`${id}-note`} value={note} rows={2} className="mt-1.5 min-h-16 resize-none md:text-ui" onChange={(event) => setNote(event.target.value)} />
          <div className="flex flex-wrap justify-end gap-2 pt-2 pb-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => write(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {words.send}
            </Button>
          </div>
        </form>
      )}
      {open && !asking && (onAppeal || (state.type === "verify" && onVerify)) && (
        <RunCardFooter>
          {onAppeal && (
            <Button ref={trigger} variant={state.type === "verify" ? "ghost" : "secondary"} size="sm" onClick={() => write(true)}>
              {words.appeal}
            </Button>
          )}
          {state.type === "verify" && onVerify && (
            <Button size="sm" onClick={onVerify}>
              {state.label}
            </Button>
          )}
        </RunCardFooter>
      )}
      {state.type === "allowed" && onRetry && (
        <RunCardFooter>
          <Button size="sm" onClick={onRetry}>
            Ask again
          </Button>
        </RunCardFooter>
      )}
    </RunCard>
  )
}

export { RefusalNotice }
export type { RefusalNoticeProps, RefusalState, RefusalLimit, RefusalAlternative }
