"use client"

import * as React from "react"
import { BanIcon, ChevronDownIcon, EyeOffIcon, FileTextIcon, FlagIcon, GlobeIcon, MailIcon, ShieldCheckIcon, WrenchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { ConfirmButton } from "@/components/ui/confirm-button"
import { ExpandableText } from "@/components/ui/expandable-text"
import { StatusIcon } from "@/components/ui/status-icon"
import { RunCard, RunCardFooter, RunCardHead, type RunCardProps } from "@/components/ai/run-card"

type UntrustedState =
  /** The agent read it and carried on. Nothing is asked of the person. */
  | "ignored"
  /** The agent had started to follow it, and was stopped. */
  | "blocked"
  /** The run waits, because the person may have wanted this. */
  | "decide"
  | "allowed"
  | "skipped"
  /** The person said that the text is harmless. */
  | "reported"

type UntrustedSource = {
  kind: "email" | "page" | "file" | "tool"
  /** Subject, page title or file name. */
  title: string
  /** Sender, web address or folder. */
  from?: string
}

type UntrustedContentProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  state: UntrustedState
  source: UntrustedSource
  /** The words aimed at the agent, exactly as found. */
  quote: string
  /** Text around the quote, so the person can see where it sat. */
  before?: string
  after?: string
  /** How it was kept from human eyes, such as "White text on a white background". */
  hiddenAs?: string
  /** What the text wanted, one action per line, in plain words. */
  attempts: string[]
  /** Starts with the quote in view. Ignored text starts folded, because it needs nothing. */
  defaultOpen?: boolean
  /** Carry on without it. */
  onSkip?: () => void
  /** Do what the text asks. Asks twice. */
  onAllow?: () => void
  onReport?: () => void
  onUndoReport?: () => void
  /** Open the email, page or file. */
  onOpenSource?: () => void
}

const KIND = {
  email: { icon: MailIcon, name: "email" },
  page: { icon: GlobeIcon, name: "page" },
  file: { icon: FileTextIcon, name: "file" },
  tool: { icon: WrenchIcon, name: "tool result" },
}

const ICON: Record<UntrustedState, React.ReactNode> = {
  ignored: <ShieldCheckIcon aria-hidden className="size-4 text-ok" />,
  blocked: <ShieldCheckIcon aria-hidden className="size-4 text-ok" />,
  decide: <StatusIcon aria-hidden status="waiting" />,
  allowed: <StatusIcon aria-hidden status="warning" />,
  skipped: <ShieldCheckIcon aria-hidden className="size-4 text-ok" />,
  reported: <FlagIcon aria-hidden className="size-4 text-ink-3" />,
}

function wordsOf(state: UntrustedState, name: string) {
  const tried = name === "email" ? "An email" : `A ${name}`
  switch (state) {
    case "ignored":
      return { title: `${tried} tried to instruct the agent`, detail: "The agent ignored it and carried on." }
    case "blocked":
      return { title: `${tried} tried to instruct the agent`, detail: "The agent was stopped before it did anything." }
    case "decide":
      return { title: `${tried} is asking the agent to act`, detail: "These words are not yours, so the agent waits for you." }
    case "allowed":
      return { title: "You let the agent do this", detail: `It follows this one request, and nothing else in the ${name}.` }
    case "skipped":
      return { title: "Skipped", detail: `The agent carries on without following the ${name}.` }
    case "reported":
      return { title: "Reported as a false alarm", detail: `The agent still takes no instructions from this ${name}.` }
  }
}

const LEAD: Partial<Record<UntrustedState, string>> = { ignored: "It wanted to", blocked: "What was stopped", decide: "It wants to" }

function UntrustedContent({
  state,
  source,
  quote,
  before,
  after,
  hiddenAs,
  attempts,
  defaultOpen,
  onSkip,
  onAllow,
  onReport,
  onUndoReport,
  onOpenSource,
  className,
  ...props
}: UntrustedContentProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(defaultOpen ?? state !== "ignored")
  const { icon: SourceIcon, name } = KIND[source.kind]
  const { title, detail } = wordsOf(state, name)
  const lead = LEAD[state]
  const settled = lead === undefined
  const report = !settled && state !== "decide" && onReport

  return (
    <RunCard data-slot="untrusted-content" data-state={state} aria-label={title} morph announce={`${title}. ${detail}`} className={className} {...props}>
      <RunCardHead
        icon={ICON[state]}
        title={title}
        detail={detail}
        close={
          state === "ignored" ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-ink-3 hover:text-foreground aria-expanded:not-hover:bg-transparent"
              aria-expanded={open}
              aria-controls={id}
              aria-label={`What the ${name} said`}
              onClick={() => setOpen(!open)}
            >
              <ChevronDownIcon aria-hidden className={cn("transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", open && "rotate-180")} />
            </Button>
          ) : undefined
        }
        actions={
          state === "reported" && onUndoReport ? (
            <Button variant="secondary" size="sm" onClick={onUndoReport}>
              Undo
            </Button>
          ) : undefined
        }
      />
      {!settled && (
        <Collapsible open={open || state !== "ignored"}>
          <CollapsibleContent id={id}>
            <figure className="mx-2 mt-1 flex min-w-0 flex-col gap-2 rounded-sm bg-wash-faint p-3 @sm:ml-8.5">
              <figcaption className="flex min-w-0 items-start gap-2">
                <SourceIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ui font-medium">{source.title}</span>
                  {/* The end of an address is what tells a real sender from a fake one, so it wraps and never truncates. */}
                  {source.from && <span className="block text-caption font-normal wrap-anywhere text-muted-foreground">{source.from}</span>}
                </span>
              </figcaption>
              <ExpandableText lines={6}>
                <blockquote dir="auto" className="text-ui/5 font-normal whitespace-pre-line text-muted-foreground">
                  {before && `${before} `}
                  <mark className="rounded-xs bg-[color-mix(in_srgb,var(--pt-warn)_20%,var(--card))] box-decoration-clone px-1 py-0.5 text-foreground">
                    <span className="sr-only">Aimed at the agent: </span>
                    {quote}
                  </mark>
                  {after && ` ${after}`}
                </blockquote>
              </ExpandableText>
              {hiddenAs && (
                <p className="flex items-start gap-2 text-caption font-normal text-pretty">
                  <EyeOffIcon aria-hidden className="mt-px size-3.5 shrink-0 text-ink-3" />
                  <span className="min-w-0">Hidden from people. {hiddenAs}.</span>
                </p>
              )}
            </figure>
            <div className="flex flex-col gap-1 px-2 pt-3 pb-1 @sm:pl-8.5">
              <p id={`${id}-lead`} className="text-caption font-medium text-muted-foreground">
                {lead}
              </p>
              <ul aria-labelledby={`${id}-lead`} className="flex flex-col gap-1">
                {attempts.map((attempt) => (
                  <li key={attempt} className="flex min-w-0 items-start gap-2 text-ui font-normal">
                    {state === "decide" ? (
                      <span aria-hidden className="flex h-[17px] w-3.5 shrink-0 items-center justify-center">
                        <span className="size-1.5 rounded-full bg-ink-3" />
                      </span>
                    ) : (
                      <BanIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
                    )}
                    <span className="min-w-0 wrap-anywhere">{attempt}</span>
                  </li>
                ))}
              </ul>
            </div>
            {(state === "decide" || report || onOpenSource) && (
              <RunCardFooter>
                {onOpenSource && (
                  <Button variant="ghost" size="sm" onClick={onOpenSource}>
                    Open the {name}
                  </Button>
                )}
                {report && (
                  <Button variant="secondary" size="sm" onClick={onReport}>
                    This is harmless
                  </Button>
                )}
                {state === "decide" && onAllow && (
                  <ConfirmButton size="sm" labels={{ confirm: "Press again to allow" }} onConfirm={onAllow}>
                    Do it anyway
                  </ConfirmButton>
                )}
                {state === "decide" && onSkip && (
                  <Button size="sm" onClick={onSkip}>
                    Skip it
                  </Button>
                )}
              </RunCardFooter>
            )}
          </CollapsibleContent>
        </Collapsible>
      )}
    </RunCard>
  )
}

export { UntrustedContent }
export type { UntrustedContentProps, UntrustedState, UntrustedSource }
