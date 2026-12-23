"use client"

import * as React from "react"
import { ArrowLeftIcon, CheckIcon, HeadsetIcon, PanelRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { StatusIcon } from "@/components/ui/status-icon"
import { HumanHandoff, type HandoffPerson } from "@/components/ai/human-handoff"
import { Thread } from "@/components/ai/thread"
import { firstName, handoffOf, type SupportCase } from "@/components/templates/support-handoff-data"
import { CaseMessages } from "@/components/templates/support-handoff-messages"
import { SupportQueue } from "@/components/templates/support-handoff-queue"
import { CaseFooter, type CaseActions } from "@/components/templates/support-handoff-reply"

function Brief({ item, me, onReturn }: { item: SupportCase; me: HandoffPerson; onReturn?: CaseActions["onReturn"] }) {
  const handoff = item.state === "mine" ? handoffOf(item, me) : null
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {handoff ? (
        <HumanHandoff side="staff" agentName="the assistant" stroke={false} state={handoff} customer={item.customer} reason={item.reason} summary={item.summary} tried={item.tried} onReturn={onReturn && ((note) => onReturn(item.id, note))} />
      ) : (
        item.state !== "waiting" &&
        item.state !== "joining" && (
          <section className="px-1">
            <h3 className="text-caption font-medium text-muted-foreground">Summary from the assistant</h3>
            <p className="mt-1 text-ui font-normal text-pretty">{item.summary.text}</p>
          </section>
        )
      )}
      {item.promised && item.promised.length > 0 && (
        <section className="px-1">
          <h3 className="text-caption font-medium text-muted-foreground">Already promised to {firstName(item.customer)}</h3>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {item.promised.map((promise) => (
              <li key={promise} className="flex min-w-0 items-start gap-2 text-ui font-normal text-pretty">
                <StatusIcon aria-hidden status="waiting" className="mt-px size-4 shrink-0" />
                <span className="min-w-0">{promise}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {item.facts && item.facts.length > 0 && (
        <section className="px-1">
          <h3 className="text-caption font-medium text-muted-foreground">Customer</h3>
          <dl className="mt-1.5 flex flex-col gap-1.5 text-ui">
            {item.facts.map((fact) => (
              <div key={fact.label} className="flex min-w-0 items-baseline justify-between gap-4">
                <dt className="shrink-0 font-normal text-muted-foreground">{fact.label}</dt>
                <dd className="min-w-0 text-end font-medium wrap-break-word tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

type SupportHandoffProps = Omit<React.ComponentProps<"div">, "children"> &
  CaseActions & {
    cases: SupportCase[]
    /** The person at this desk. */
    me: HandoffPerson
    /** How soon somebody should answer, such as "5 min". */
    target?: string
    defaultSelected?: string
    onSelectedChange?: (id: string) => void
    /** With room for one column, start on the open chat and not on the queue. */
    defaultOpen?: boolean
    loading?: boolean
  }

function SupportHandoff({ cases, me, target, defaultSelected, onSelectedChange, defaultOpen = false, loading = false, className, onSolve, onReturn, onRetrySend, ...rest }: SupportHandoffProps) {
  const { onTake, onSend, onDraft, onDismissDraft, onReopen, ...props } = rest
  const rootRef = React.useRef<HTMLDivElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const [selected, setSelected] = React.useState(defaultSelected)
  const [open, setOpen] = React.useState(defaultOpen)
  const [brief, setBrief] = React.useState(false)
  // Each chat keeps its own unsent words, so looking at another one never loses them.
  const [texts, setTexts] = React.useState<Record<string, string>>({})
  const item = cases.find((entry) => entry.id === selected) ?? cases[0]

  // A button that was pressed can leave with its state, such as Mark solved.
  const seen = React.useRef({ id: item?.id, state: item?.state })
  React.useEffect(() => {
    if (seen.current.id === item?.id && seen.current.state !== item?.state && item?.state !== "mine" && document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
    seen.current = { id: item?.id, state: item?.state }
  }, [item?.id, item?.state])

  const select = (id: string) => {
    setSelected(id)
    setOpen(true)
    onSelectedChange?.(id)
    requestAnimationFrame(() => {
      if (!rootRef.current?.querySelector<HTMLElement>("[data-case]")?.offsetParent) heading.current?.focus({ preventScroll: true })
    })
  }
  const back = () => {
    setOpen(false)
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(`[data-case="${CSS.escape(item?.id ?? "")}"]`)?.focus())
  }

  return (
    <div ref={rootRef} data-slot="support-handoff" className={cn("@container/desk relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)} {...props}>
      <section aria-label="Queue" aria-busy={loading || undefined} className={cn("min-h-0 w-full shrink-0 flex-col @4xl/desk:flex @4xl/desk:w-[272px] @4xl/desk:shadow-[1px_0_0_var(--border)]", open ? "hidden" : "flex")}>
        <SupportQueue cases={cases} selected={item?.id} target={target} loading={loading} onSelect={select} />
      </section>

      <section aria-label={item ? `Chat with ${item.customer.name}` : "Chat"} className={cn("min-h-0 min-w-0 flex-1 flex-col @4xl/desk:flex", open ? "flex" : "hidden")}>
        {item && !loading ? (
          <>
            <header className="flex min-h-14 shrink-0 items-center gap-2 px-3 py-2 shadow-[0_1px_0_var(--border)] @4xl/desk:px-5">
              <Button variant="ghost" size="icon" aria-label="Back to the queue" onClick={back} className="-ms-1 text-ink-3 hover:text-foreground @4xl/desk:hidden">
                <ArrowLeftIcon aria-hidden />
              </Button>
              <div className="min-w-0 flex-1">
                <h2 ref={heading} tabIndex={-1} className="truncate text-label font-medium outline-none">
                  {item.customer.name}
                </h2>
                <p className="truncate text-caption font-medium text-muted-foreground">{item.subject}</p>
              </div>
              {onSolve && item.state === "mine" && (
                <Button variant="secondary" size="sm" onClick={() => onSolve(item.id)}>
                  <CheckIcon aria-hidden data-icon="inline-start" />
                  Mark solved
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setBrief(true)} className="text-ink-64 hover:text-foreground @6xl/desk:hidden">
                <PanelRightIcon aria-hidden data-icon="inline-start" />
                <span className="@max-md/desk:sr-only">{item.state === "mine" ? "Hand back" : "Details"}</span>
              </Button>
            </header>
            <Thread
              key={item.id}
              className="min-h-0 flex-1 [container-type:size]"
              contentClassName="gap-5"
              footer={
                <CaseFooter
                  item={item}
                  me={me}
                  text={texts[item.id] ?? ""}
                  onTextChange={(text) => setTexts((all) => ({ ...all, [item.id]: text }))}
                  onTake={onTake}
                  onSend={onSend}
                  onDraft={onDraft}
                  onDismissDraft={onDismissDraft}
                  onReopen={onReopen}
                />
              }
            >
              <CaseMessages item={item} onRetry={onRetrySend && ((message) => onRetrySend(item.id, message))} />
            </Thread>
          </>
        ) : (
          !loading && (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HeadsetIcon aria-hidden />
                </EmptyMedia>
                <EmptyTitle>No open chats</EmptyTitle>
                <EmptyDescription>The assistant is answering everyone. A chat lands here when somebody asks for a person.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )
        )}
      </section>

      {item && !loading && (
        <>
          <aside aria-label="About this chat" className="hidden min-h-0 w-[320px] shrink-0 overflow-y-auto bg-stage p-3 pb-6 @6xl/desk:block">
            <Brief key={item.id} item={item} me={me} onReturn={onReturn} />
          </aside>
          <Sheet open={brief} onOpenChange={setBrief}>
            <SheetContent container={rootRef} finalFocus={heading}>
              <SheetHeader>
                <SheetTitle>About this chat</SheetTitle>
                <SheetDescription>What the assistant tried and what it promised.</SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-6">
                <Brief
                  item={item}
                  me={me}
                  onReturn={
                    onReturn &&
                    ((id, note) => {
                      setBrief(false)
                      onReturn(id, note)
                    })
                  }
                />
              </div>
            </SheetContent>
          </Sheet>
        </>
      )}
    </div>
  )
}

export { SupportHandoff }
export type { SupportHandoffProps }
