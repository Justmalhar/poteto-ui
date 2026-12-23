"use client"

import * as React from "react"
import { CheckIcon, RefreshCwIcon, SparklesIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { Composer } from "@/components/ai/composer"
import { HumanHandoff, type HandoffPerson } from "@/components/ai/human-handoff"
import { Sources } from "@/components/ai/sources"
import { firstName, handoffOf, type ReplyDraft, type SupportCase } from "@/components/templates/support-handoff-data"

type CaseActions = {
  /** Claim it. Set the state to joining, then to mine, or to taken when a colleague was faster. */
  onTake?: (id: string) => void
  /** Give it back to the assistant, with a note it reads first. */
  onReturn?: (id: string, note: string) => void
  onSend?: (id: string, text: string) => void
  onRetrySend?: (id: string, message: string) => void
  /** Ask for another draft. */
  onDraft?: (id: string) => void
  onDismissDraft?: (id: string) => void
  onSolve?: (id: string) => void
  onReopen?: (id: string) => void
}

function Draft({ draft, onUse, onAgain, onDismiss }: { draft: ReplyDraft; onUse: () => void; onAgain?: () => void; onDismiss?: () => void }) {
  return (
    <section aria-label="Drafted reply" aria-busy={draft.status === "writing" || undefined} className="flex min-w-0 flex-col gap-2.5 rounded-lg bg-surface p-3.5 shadow-ring">
      <div className="flex min-h-6 items-center gap-2">
        <SparklesIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
        <p role="status" className="min-w-0 flex-1 text-ui font-medium">
          {draft.status === "writing" ? "Drafting a reply" : draft.status === "failed" ? "The draft did not finish" : "Drafted for you, not sent"}
        </p>
        {onDismiss && (
          <Button variant="ghost" size="icon-xs" aria-label="Dismiss the draft" onClick={onDismiss} className="text-ink-3 hover:text-foreground">
            <XIcon aria-hidden />
          </Button>
        )}
      </div>
      {draft.status === "writing" ? (
        <div aria-hidden className="flex flex-col gap-2 py-1">
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-3 w-2/3 rounded-full" />
        </div>
      ) : (
        draft.text && <p className="max-h-32 overflow-y-auto text-label font-normal text-pretty wrap-break-word whitespace-pre-line">{draft.text}</p>
      )}
      {draft.check && draft.status === "ready" && (
        <p className="flex items-start gap-1.5 text-ui font-medium text-pretty">
          <StatusIcon aria-hidden status="warning" className="mt-px size-3.5 shrink-0" />
          {draft.check}
        </p>
      )}
      {draft.status !== "writing" && (
        <div className="flex min-w-0 flex-wrap items-start gap-1.5">
          {draft.status === "ready" && (
            <Button size="sm" onClick={onUse}>
              Edit and send
            </Button>
          )}
          {onAgain && (
            <Button variant="ghost" size="sm" onClick={onAgain}>
              <RefreshCwIcon aria-hidden data-icon="inline-start" />
              {draft.status === "failed" ? "Try again" : "Write another"}
            </Button>
          )}
          {draft.sources && draft.sources.length > 0 && <Sources sources={draft.sources} className="min-w-0" />}
        </div>
      )}
    </section>
  )
}

function Strip({ icon, children, action }: { icon: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-card py-3 pr-3 pl-4 shadow-ring">
      <p role="status" className="flex min-w-0 flex-1 basis-44 items-start gap-2 text-ui font-medium text-pretty">
        <span className="mt-px shrink-0 [&_svg]:size-4">{icon}</span>
        <span className="min-w-0">{children}</span>
      </p>
      {action}
    </div>
  )
}

type CaseFooterProps = CaseActions & {
  item: SupportCase
  me: HandoffPerson
  text: string
  onTextChange: (text: string) => void
}

/** What a person can do right now: take over, reply, or read along. One thing at a time. */
function CaseFooter({ item, me, text, onTextChange, onTake, onSend, onDraft, onDismissDraft, onReopen }: CaseFooterProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const handoff = handoffOf(item, me)
  const customer = firstName(item.customer)
  const take = onTake && (() => onTake(item.id))

  const focus = () =>
    requestAnimationFrame(() => {
      const field = box.current?.querySelector<HTMLTextAreaElement>("[data-slot=composer-input]")
      field?.focus({ preventScroll: true })
      field?.setSelectionRange(field.value.length, field.value.length)
    })

  // Whoever takes the chat writes next, so the field is ready as soon as it is theirs.
  const before = React.useRef(item.state)
  React.useEffect(() => {
    if (before.current === "joining" && item.state === "mine") focus()
    before.current = item.state
  }, [item.state])

  return (
    <div ref={box} className="flex min-w-0 flex-col gap-2">
      {(item.state === "waiting" || item.state === "joining") && handoff && (
        <HumanHandoff side="staff" agentName="the assistant" state={handoff} customer={item.customer} reason={item.reason} summary={item.summary} tried={item.tried} onTake={take} className="max-h-[52cqh] overflow-y-auto" />
      )}
      {item.state === "mine" && (
        <>
          {item.draft && (
            <Draft
              draft={item.draft}
              onUse={() => {
                // Words that are already in the field stay above the draft.
                onTextChange([text.trim(), item.draft?.text].filter(Boolean).join("\n\n"))
                onDismissDraft?.(item.id)
                focus()
              }}
              onAgain={onDraft && (() => onDraft(item.id))}
              onDismiss={
                onDismissDraft &&
                (() => {
                  onDismissDraft(item.id)
                  focus()
                })
              }
            />
          )}
          <Composer
            value={text}
            onValueChange={onTextChange}
            disabled={!onSend}
            onSubmit={(value) => onSend?.(item.id, value)}
            placeholder={`Reply to ${customer}`}
            tools={
              onDraft && !item.draft ? (
                <Button type="button" variant="ghost" size="icon" aria-label="Draft a reply" onClick={() => onDraft(item.id)} className="text-ink-3 hover:text-foreground">
                  <SparklesIcon aria-hidden />
                </Button>
              ) : undefined
            }
          />
        </>
      )}
      {item.state === "taken" && (
        <Strip
          icon={<StatusIcon aria-hidden status="running" />}
          action={
            take && (
              <Button variant="secondary" size="sm" onClick={take}>
                Take it from {item.owner ? firstName(item.owner) : "them"}
              </Button>
            )
          }
        >
          {item.owner?.name ?? "A colleague"} is answering. You can read along.
        </Strip>
      )}
      {(item.state === "assistant" || item.state === "returned") && (
        <Strip
          icon={<SparklesIcon aria-hidden className="text-ink-3" />}
          action={
            take && (
              <Button variant="secondary" size="sm" onClick={take}>
                Take over
              </Button>
            )
          }
        >
          The assistant is answering {customer}.{item.note && <span className="block font-normal text-muted-foreground">Your note: {item.note}</span>}
        </Strip>
      )}
      {item.state === "solved" && (
        <Strip
          icon={<CheckIcon aria-hidden className="text-ok" />}
          action={
            onReopen && (
              <Button variant="secondary" size="sm" onClick={() => onReopen(item.id)}>
                Open again
              </Button>
            )
          }
        >
          Solved. {customer} can still write back.
        </Strip>
      )}
    </div>
  )
}

export { CaseFooter }
export type { CaseActions }
