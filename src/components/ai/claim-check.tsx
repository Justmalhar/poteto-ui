"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleHelpIcon,
  CircleXIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { StatusIcon } from "@/components/ui/status-icon"
import { Toggle } from "@/components/ui/toggle"
import { RunCard, RunCardHead, count, type RunCardProps } from "@/components/ai/run-card"
import { Favicon, domainOf, type Source } from "@/components/ai/sources"

type ClaimVerdict = "checking" | "supported" | "partly" | "contradicted" | "unsupported"

type ClaimPassage = {
  source: Source
  /** The passage from the source, word for word. */
  text: string
  /** The words in the passage that settle it. */
  match?: string
}

type Claim = {
  id: string
  text: string
  verdict: ClaimVerdict
  /** Why, in one sentence. */
  note?: string
  passages?: ClaimPassage[]
  /** The sentence as the sources would have it. */
  correction?: string
}

type ClaimCheckProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  /** The answer in order. Plain strings are text that claims nothing, "\n\n" starts a paragraph. */
  answer: (string | Claim)[]
  /** The claim whose evidence starts open. */
  defaultClaimId?: string
  defaultDoubtful?: boolean
  /** Put the correction in place of the claim. */
  onCorrect?: (claim: Claim) => void
  onRemove?: (claim: Claim) => void
}

type VerdictLook = { icon: LucideIcon; tone: string; line: string; label: string; short: string }

// Each verdict has its own shape and its own line, so none depends on its color.
const VERDICTS: Record<ClaimVerdict, VerdictLook> = {
  supported: { icon: CircleCheckIcon, tone: "text-ok", line: "decoration-transparent", label: "Supported", short: "supported" },
  partly: { icon: CircleAlertIcon, tone: "text-warn", line: "decoration-warn decoration-dashed", label: "Partly supported", short: "partly" },
  contradicted: { icon: CircleXIcon, tone: "text-destructive", line: "decoration-destructive decoration-wavy", label: "Contradicted", short: "contradicted" },
  unsupported: { icon: CircleHelpIcon, tone: "text-ink-3", line: "decoration-ink-52 decoration-dotted", label: "No source found", short: "no source" },
  checking: { icon: CircleDashedIcon, tone: "text-ink-3", line: "decoration-transparent", label: "Checking", short: "still checking" },
}

const ORDER = Object.keys(VERDICTS) as ClaimVerdict[]
const isDoubtful = (claim: Claim) => claim.verdict === "partly" || claim.verdict === "contradicted" || claim.verdict === "unsupported"

function VerdictIcon({ verdict, className }: { verdict: ClaimVerdict; className?: string }) {
  const { icon: Icon, tone } = VERDICTS[verdict]
  return <Icon aria-hidden className={cn("size-3.5 shrink-0", tone, className)} />
}

type ClaimTextProps = { claim: Claim; open: boolean; dim: boolean; panelId: string; onToggle: () => void; ref: (node: HTMLSpanElement | null) => void }

// A span, because a real button cannot wrap across lines like the sentence it holds.
function ClaimText({ claim, open, dim, panelId, onToggle, ref }: ClaimTextProps) {
  const at = claim.text.lastIndexOf(" ") + 1
  const { label, line } = VERDICTS[claim.verdict]
  const inert = claim.verdict === "checking"
  return (
    <span
      ref={ref}
      role={inert ? undefined : "button"}
      tabIndex={inert ? undefined : 0}
      aria-expanded={inert ? undefined : open}
      aria-controls={inert ? undefined : panelId}
      data-verdict={claim.verdict}
      onClick={inert ? undefined : onToggle}
      onKeyDown={(event) => {
        if (inert || (event.key !== "Enter" && event.key !== " ")) return
        event.preventDefault()
        onToggle()
      }}
      className={cn(
        "rounded-xs box-decoration-clone py-0.5 outline-none transition-[background-color,color,box-shadow] duration-[160ms] motion-reduce:transition-none",
        !inert && "cursor-pointer hover:bg-wash hover:shadow-[0_0_0_2px_var(--color-wash)] focus-visible:shadow-focus",
        open && "bg-wash not-focus-visible:shadow-[0_0_0_2px_var(--color-wash)]",
        (dim || inert) && "text-muted-foreground"
      )}
    >
      <span className={cn("underline decoration-[1.5px] underline-offset-[5px] transition-[text-decoration-color] duration-[220ms]", line)}>{claim.text.slice(0, at)}</span>
      {/* The icon stays with the last word, so it never starts a line alone. */}
      <span className="whitespace-nowrap">
        <span className={cn("underline decoration-[1.5px] underline-offset-[5px]", line)}>{claim.text.slice(at)}</span>
        <VerdictIcon verdict={claim.verdict} className={cn("ms-1 inline-block align-[-2px]", dim && "opacity-50")} />
      </span>
      <span className="sr-only"> ({label})</span>
    </span>
  )
}

function Passage({ passage }: { passage: ClaimPassage }) {
  const at = passage.match ? passage.text.indexOf(passage.match) : -1
  const end = at + (passage.match?.length ?? 0)
  return (
    <blockquote className="text-ui/5 font-normal wrap-break-word">
      {at < 0 ? (
        passage.text
      ) : (
        <>
          {passage.text.slice(0, at)}
          <mark className="rounded-xs bg-wash-on box-decoration-clone px-1 py-0.5 font-medium text-foreground">{passage.text.slice(at, end)}</mark>
          {passage.text.slice(end)}
        </>
      )}
    </blockquote>
  )
}

type EvidenceProps = {
  claim: Claim
  place: string
  onStep?: (by: 1 | -1) => void
  onClose: () => void
  onCorrect?: () => void
  onRemove?: () => void
}

function Evidence({ claim, place, onStep, onClose, onCorrect, onRemove }: EvidenceProps) {
  const passages = claim.passages ?? []
  const versus = claim.verdict === "contradicted" || claim.verdict === "partly"
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-sm bg-wash-faint p-3">
      <div className="flex min-w-0 items-center gap-2">
        <VerdictIcon verdict={claim.verdict} className="size-4" />
        <p className="min-w-0 flex-1 text-ui font-medium">{VERDICTS[claim.verdict].label}</p>
        <div className="-my-1 -mr-1 flex shrink-0 items-center text-ink-3">
          {onStep && (
            <>
              <Button variant="ghost" size="icon-sm" aria-label="Previous claim" onClick={() => onStep(-1)}>
                <ChevronLeftIcon aria-hidden />
              </Button>
              <span className="px-1 text-caption text-muted-foreground tabular-nums">{place}</span>
              <Button variant="ghost" size="icon-sm" aria-label="Next claim" onClick={() => onStep(1)}>
                <ChevronRightIcon aria-hidden />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon-sm" aria-label="Close the evidence" onClick={onClose}>
            <XIcon aria-hidden />
          </Button>
        </div>
      </div>
      {claim.note && <p className="text-ui font-normal text-pretty text-ink-2">{claim.note}</p>}
      {passages.length > 0 && (
        <div className={cn("grid min-w-0 gap-2", versus && "@md:grid-cols-2")}>
          {versus && (
            <div className="flex min-w-0 flex-col gap-1 rounded-xs bg-card p-3">
              <p className="text-caption text-muted-foreground">The answer says</p>
              <p className="text-ui/5 font-normal wrap-break-word">{claim.text}</p>
            </div>
          )}
          {passages.map((passage) => (
            <div key={passage.source.url + passage.text} className="flex min-w-0 flex-col gap-1 rounded-xs bg-card p-3 pb-1.5">
              <p className="text-caption text-muted-foreground">The source says</p>
              <Passage passage={passage} />
              <a
                href={passage.source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-auto -mx-1.5 flex min-h-11 min-w-0 items-center gap-2 rounded-xs px-1.5 py-1 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash motion-safe:active:scale-[0.98] focus-visible:shadow-focus"
              >
                <Favicon url={passage.source.url} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ui font-medium">{passage.source.title}</span>
                  <span className="block truncate text-caption text-muted-foreground">{domainOf(passage.source.url)}</span>
                </span>
              </a>
            </div>
          ))}
        </div>
      )}
      {claim.correction && onCorrect && (
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-caption text-muted-foreground">Say this instead</p>
          <p className="text-ui/5 font-normal wrap-break-word">{claim.correction}</p>
        </div>
      )}
      {(onRemove || (claim.correction && onCorrect)) && (
        <div className="flex flex-wrap justify-end gap-2">
          {onRemove && (
            <Button variant="ghost" size="sm" onClick={onRemove}>
              Remove sentence
            </Button>
          )}
          {claim.correction && onCorrect && (
            <Button size="sm" onClick={onCorrect}>
              Correct it
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function ClaimCheck({ answer, defaultClaimId, defaultDoubtful = false, onCorrect, onRemove, className, ...props }: ClaimCheckProps) {
  const id = React.useId()
  const nodes = React.useRef(new Map<string, HTMLSpanElement>())
  const body = React.useRef<HTMLDivElement>(null)
  const [openId, setOpenId] = React.useState(defaultClaimId)
  const [only, setOnly] = React.useState(defaultDoubtful)

  const claims = answer.filter((part) => typeof part !== "string")
  const doubtful = claims.filter(isDoubtful)
  const waiting = claims.filter((claim) => claim.verdict === "checking").length
  const filtered = only && doubtful.length > 0
  const reachable = filtered ? doubtful : claims.filter((claim) => claim.verdict !== "checking")
  const current = claims.find((claim) => claim.id === openId && claim.verdict !== "checking")
  // Keeps the last evidence on screen while the panel folds away.
  const [shown, setShown] = React.useState(current)
  if (current && current !== shown) setShown(current)

  const close = () => {
    if (openId) nodes.current.get(openId)?.focus()
    setOpenId(undefined)
  }
  const step = (by: 1 | -1) => {
    const at = reachable.findIndex((claim) => claim.id === openId)
    setOpenId(reachable[(at + by + reachable.length) % reachable.length].id)
  }
  const settle = (claim: Claim, act: (claim: Claim) => void) => {
    const next = doubtful.find((other) => other.id !== claim.id)
    setOpenId(next?.id)
    // The panel folds away with the pressed button inside it, so the card takes the focus first.
    if (!next) body.current?.closest<HTMLElement>("[data-slot=claim-check]")?.focus({ preventScroll: true })
    act(claim)
  }

  const title = waiting > 0 ? `Checking ${count(claims.length, "claim")}` : doubtful.length === 0 ? "Every claim has a source" : `${count(doubtful.length, "claim")} to look at`
  const at = shown ? reachable.findIndex((claim) => claim.id === shown.id) : -1
  const paragraphs: (string | Claim)[][] = [[]]
  for (const part of answer) {
    if (part === "\n\n") paragraphs.push([])
    else paragraphs.at(-1)!.push(part)
  }

  return (
    <RunCard
      data-slot="claim-check"
      data-state={waiting > 0 ? "checking" : "checked"}
      aria-label="Claims in this answer"
      announce={title}
      className={className}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !current) return
        event.stopPropagation()
        close()
      }}
      {...props}
    >
      <RunCardHead
        icon={<StatusIcon aria-hidden status={waiting > 0 ? "running" : doubtful.length > 0 ? "warning" : "done"} progress={waiting > 0 ? ((claims.length - waiting) / claims.length) * 100 : undefined} />}
        title={title}
        detail={
          <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-caption/[17px] tabular-nums">
            {ORDER.map((verdict) => {
              const n = claims.filter((claim) => claim.verdict === verdict).length
              return n === 0 ? null : (
                <li key={verdict} className="flex items-center gap-1">
                  <VerdictIcon verdict={verdict} />
                  {n} {VERDICTS[verdict].short}
                </li>
              )
            })}
          </ul>
        }
        actions={
          doubtful.length > 0 && doubtful.length < claims.length ? (
            <Toggle size="sm" variant="outline" pressed={only} onPressedChange={setOnly}>
              Doubtful only
            </Toggle>
          ) : undefined
        }
      />
      <div ref={body} className="flex flex-col gap-3 px-2 pt-2 pb-3 text-prose/7 font-normal wrap-break-word">
        {paragraphs.map((parts, index) => (
          <p key={index}>
            {parts.map((part, key) =>
              typeof part === "string" ? (
                <span key={key} className={cn("transition-colors duration-[220ms]", filtered && "text-muted-foreground")}>
                  {part}
                </span>
              ) : (
                <React.Fragment key={part.id}>
                  <ClaimText
                    ref={(node) => {
                      if (node) nodes.current.set(part.id, node)
                      else nodes.current.delete(part.id)
                    }}
                    claim={part}
                    open={part.id === openId}
                    dim={filtered && !isDoubtful(part)}
                    panelId={id}
                    onToggle={() => setOpenId(part.id === openId ? undefined : part.id)}
                  />{" "}
                </React.Fragment>
              )
            )}
          </p>
        ))}
      </div>
      <Collapsible open={current !== undefined}>
        <CollapsibleContent id={id} role="region" aria-label="Evidence" className="rounded-sm">
          {shown && (
            <Evidence
              claim={shown}
              place={`${at + 1} of ${reachable.length}`}
              onStep={at >= 0 && reachable.length > 1 ? step : undefined}
              onClose={close}
              onCorrect={isDoubtful(shown) && onCorrect ? () => settle(shown, onCorrect) : undefined}
              onRemove={isDoubtful(shown) && onRemove ? () => settle(shown, onRemove) : undefined}
            />
          )}
        </CollapsibleContent>
      </Collapsible>
    </RunCard>
  )
}

export { ClaimCheck }
export type { ClaimCheckProps, Claim, ClaimPassage, ClaimVerdict }
