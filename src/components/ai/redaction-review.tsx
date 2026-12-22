"use client"

import * as React from "react"
import { EllipsisIcon, LockIcon, ShieldCheckIcon, TextCursorInputIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ComposerOverlay, typeInto, useComposerField } from "@/components/ai/composer-overlay"
import { RunCard, RunCardFooter, RunCardHead, RunRow, count } from "@/components/ai/run-card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { StatusIcon } from "@/components/ui/status-icon"

type RedactionFinding = {
  /** What it is, such as "API key" or "Email address". */
  kind: string
  /** The exact words in the draft. */
  text: string
  /** The name of the policy that forbids it. It can only be replaced, never sent. */
  blockedBy?: string
}

type RedactionReplacement = RedactionFinding & { placeholder: string }

type RedactionStatus = "idle" | "scanning" | "failed"

type RedactionReviewProps = React.ComponentProps<"div"> & {
  /** The draft. Pass the same value to the Composer inside. */
  value: string
  /** From findSensitive, or from your own scanner. Findings whose text left the draft are ignored. */
  findings: RedactionFinding[]
  /** Set scanning while a server checks the draft. Sending waits for it. */
  status?: RedactionStatus
  onRetry?: () => void
  /** Every label given so far and what it stands for. Keep them, to put the originals back into the reply. */
  onReplace?: (replacements: RedactionReplacement[]) => void
  /** Someone marked a finding as not sensitive. */
  onDismiss?: (finding: RedactionFinding) => void
  /** Sent with findings still in it. Without this handler nobody can. */
  onOverride?: (reason: string, findings: RedactionFinding[]) => void
  /** Says who reads the reason. */
  overrideNote?: string
}

function luhn(text: string) {
  const digits = text.replace(/\D/g, "").split("").reverse().map(Number)
  const sum = digits.reduce((total, digit, index) => total + (index % 2 ? (digit > 4 ? digit * 2 - 9 : digit * 2) : digit), 0)
  return digits.length >= 13 && sum % 10 === 0
}

// The rule names match the Guardrails dashboard.
const RULES: { kind: string; pattern: RegExp; check?: (text: string) => boolean }[] = [
  { kind: "Private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g },
  { kind: "API key", pattern: /\b(?:sk|pk|rk|whsec)[-_][\w-]{16,}|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bAKIA[A-Z0-9]{16}\b|\bxox[abprs]-[\w-]{10,}|\bAIza[\w-]{30,}/g },
  { kind: "Card number", pattern: /\b\d(?:[ -]?\d){12,18}\b/g, check: luhn },
  { kind: "Email address", pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { kind: "Phone number", pattern: /(?<![\w.])\+\d{1,3}(?:[ .-]?\(?\d{2,4}\)?){2,5}(?!\w)|(?<![\w.])\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?!\w)/g },
]

/** Finds keys, cards, emails and phone numbers. It runs in the browser, so nothing leaves before it is checked. */
function findSensitive(text: string): RedactionFinding[] {
  const found: RedactionFinding[] = []
  let left = text
  for (const { kind, pattern, check } of RULES) {
    left = left.replace(pattern, (match) => {
      if (check && !check(match)) return match
      if (!found.some((entry) => entry.text === match)) found.push({ kind, text: match })
      // Blanked, so a later rule cannot find a part of it again.
      return "\n".repeat(match.length)
    })
  }
  return found.sort((a, b) => text.indexOf(a.text) - text.indexOf(b.text))
}

// Enough to recognise it, never enough to use it from a screenshot.
function mask(text: string) {
  if (text.includes("@")) return `${text[0]}…${text.slice(text.indexOf("@"))}`
  return `${/^[a-z]+[-_]/i.exec(text)?.[0] ?? ""}…${text.replace(/\s/g, "").slice(-4)}`
}

type Mark = { start: number; end: number; tone: "found" | "blocked" | "replaced" }

function marksIn(value: string, terms: { text: string; tone: Mark["tone"] }[]) {
  const marks: Mark[] = []
  for (const { text, tone } of terms) {
    for (let at = value.indexOf(text); at >= 0; at = value.indexOf(text, at + text.length)) marks.push({ start: at, end: at + text.length, tone })
  }
  return marks.sort((a, b) => a.start - b.start).filter((mark, index, all) => index === 0 || mark.start >= all[index - 1].end)
}

function RedactionReview({ value, findings, status = "idle", onRetry, onReplace, onDismiss, onOverride, overrideNote, className, children, ...props }: RedactionReviewProps) {
  const [field, ref] = useComposerField()
  const card = React.useRef<HTMLDivElement>(null)
  const cleared = React.useRef(false)
  // Every label ever given, so an undo still finds its original and a second message does not reuse a number.
  const [replaced, setReplaced] = React.useState<RedactionReplacement[]>([])
  const [safe, setSafe] = React.useState<string[]>([])
  const [refused, setRefused] = React.useState(false)
  const [held, setHeld] = React.useState(false)
  const [reason, setReason] = React.useState<string | null>(null)

  const present = findings.filter((finding) => value.includes(finding.text))
  const open = present.filter((finding) => finding.blockedBy || !safe.includes(finding.text))
  const kept = present.filter((finding) => !open.includes(finding))
  const swapped = replaced.filter((entry) => value.includes(entry.placeholder))
  const blocked = open.filter((finding) => finding.blockedBy)
  const failed = status === "failed"
  const scanning = status === "scanning"
  const stop = value.trim() !== "" && (open.length > 0 || scanning || failed)
  const asking = reason !== null && (open.length > 0 || failed) && blocked.length === 0

  const submit = React.useEffectEvent(() => {
    if (!field) return
    cleared.current = true
    field.form?.requestSubmit()
    cleared.current = false
    setReason(null)
    setRefused(false)
  })

  // Someone pressed Enter while the check was still running.
  const settle = React.useEffectEvent(() => {
    if (!held || scanning) return
    setHeld(false)
    if (stop) setRefused(true)
    else submit()
  })
  React.useEffect(() => {
    if (scanning) return
    const timer = setTimeout(settle)
    return () => clearTimeout(timer)
  }, [scanning])

  const refuse = (event: React.SyntheticEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (scanning && !open.length) return setHeld(true)
    setRefused(true)
    card.current?.focus()
  }

  const replace = (list: RedactionFinding[]) => {
    if (!field) return
    const next = [...replaced]
    for (const finding of list) {
      const known = next.find((entry) => entry.text === finding.text)
      const number = Math.max(0, ...next.filter((entry) => entry.kind === finding.kind).map((entry) => Number(/(\d+)\]$/.exec(entry.placeholder)?.[1]))) + 1
      const placeholder = known?.placeholder ?? `[${finding.kind} ${number}]`
      for (let at = field.value.lastIndexOf(finding.text); at >= 0; at = field.value.lastIndexOf(finding.text)) typeInto(field, at, at + finding.text.length, placeholder)
      if (!known) next.push({ ...finding, placeholder })
    }
    setReplaced(next)
    setRefused(false)
    onReplace?.(next)
    const left = open.length - list.length
    if (left) requestAnimationFrame(() => card.current?.querySelector<HTMLElement>("[data-replace]")?.focus())
  }

  const restore = (entry: RedactionReplacement) => {
    if (!field) return
    for (let at = field.value.lastIndexOf(entry.placeholder); at >= 0; at = field.value.lastIndexOf(entry.placeholder)) typeInto(field, at, at + entry.placeholder.length, entry.text)
  }

  const show = (text: string) => {
    if (!field) return
    const at = field.value.indexOf(text)
    // The menu gives the focus back to its button first.
    setTimeout(() => {
      field.focus()
      field.setSelectionRange(at, at + text.length)
    }, 60)
  }

  const terms = [
    ...open.map((finding) => ({ text: finding.text, tone: finding.blockedBy ? ("blocked" as const) : ("found" as const) })),
    ...swapped.map((entry) => ({ text: entry.placeholder, tone: "replaced" as const })),
  ]
  const marks = marksIn(value, terms)
  const handled = [swapped.length && `${swapped.length} replaced`, kept.length && `${kept.length} marked as not sensitive`].filter(Boolean).join(", ")
  const visible = open.length + kept.length + swapped.length > 0 || failed || held

  const head = failed
    ? { icon: <StatusIcon aria-hidden status="failed" />, title: "The draft could not be checked", detail: "Nothing was sent. Try the check again." }
    : open.length
      ? {
          icon: <StatusIcon aria-hidden status="warning" />,
          title: `${refused ? "Not sent. " : ""}${count(open.length, "private detail")} in this draft`,
          detail: blocked.length
            ? `${open.length === 1 ? "It has to be replaced" : "The locked ones have to be replaced"} before you can send.`
            : `Replace ${open.length === 1 ? "it" : "them"}, and the model sees a label instead.`,
        }
      : held
        ? { icon: <StatusIcon aria-hidden status="running" />, title: "Checking before it goes out", detail: "It sends by itself when nothing is found." }
        : { icon: <StatusIcon aria-hidden status="done" />, title: "Ready to send", detail: handled }

  return (
    <div
      ref={ref}
      data-slot="redaction-review"
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      onKeyDownCapture={(event) => {
        if (event.target !== field || event.nativeEvent.isComposing || event.keyCode === 229) return
        if (stop && event.key === "Enter" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) refuse(event)
      }}
      onSubmitCapture={(event) => {
        if (stop && !cleared.current && event.target === field?.form) refuse(event)
      }}
      {...props}
    >
      {visible && (
        <RunCard ref={card} aria-label="Private details" announce={`${head.title}. ${head.detail}`} className="motion-safe:animate-in motion-safe:duration-[260ms] motion-safe:ease-out-soft motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
          <RunCardHead
            {...head}
            actions={
              failed && onRetry ? (
                <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                  Check again
                </Button>
              ) : undefined
            }
          />
          {present.length + swapped.length > 0 && (
            <ul>
              {open.map((finding) => (
                <li key={finding.text}>
                  <RunRow
                    icon={finding.blockedBy ? <LockIcon aria-hidden className="size-4 text-destructive" /> : <span aria-hidden className="size-2 rounded-full bg-warn" />}
                    title={
                      <>
                        {finding.kind} <span className="inline-block max-w-full truncate align-bottom font-mono text-caption/[17px] font-normal text-ink-3">{mask(finding.text)}</span>
                      </>
                    }
                    detail={finding.blockedBy && `Blocked by ${finding.blockedBy}`}
                    actions={
                      <>
                        <Button type="button" data-replace variant="secondary" size="sm" aria-label={`Replace ${finding.kind}`} onClick={() => replace([finding])}>
                          Replace
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-sm" aria-label={`More for ${finding.kind}`} />}>
                            <EllipsisIcon aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem onClick={() => show(finding.text)}>
                              <TextCursorInputIcon />
                              Show in the draft
                            </DropdownMenuItem>
                            {!finding.blockedBy && (
                              <DropdownMenuItem
                                onClick={() => {
                                  setSafe([...safe, finding.text])
                                  onDismiss?.(finding)
                                }}
                              >
                                <ShieldCheckIcon />
                                Not sensitive
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </>
                    }
                  />
                </li>
              ))}
              {swapped.map((entry) => (
                <li key={entry.placeholder}>
                  <RunRow
                    icon={<StatusIcon aria-hidden status="done" />}
                    title={<span className="text-muted-foreground">{entry.placeholder.slice(1, -1)} replaced</span>}
                    actions={
                      <Button type="button" variant="ghost" size="sm" aria-label={`Put ${entry.kind} back`} onClick={() => restore(entry)}>
                        Put back
                      </Button>
                    }
                  />
                </li>
              ))}
              {kept.map((finding) => (
                <li key={finding.text}>
                  <RunRow
                    icon={<ShieldCheckIcon aria-hidden className="size-4 text-ink-3" />}
                    title={
                      <span className="text-muted-foreground">
                        {finding.kind} <span className="inline-block max-w-full truncate align-bottom font-mono text-caption/[17px] font-normal">{mask(finding.text)}</span>
                      </span>
                    }
                    detail="Not sensitive"
                    actions={
                      <Button type="button" variant="ghost" size="sm" aria-label={`Flag ${finding.kind} again`} onClick={() => setSafe(safe.filter((text) => text !== finding.text))}>
                        Undo
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          {asking ? (
            <form
              className="mt-1 flex flex-col gap-2 rounded-sm bg-wash-faint p-2"
              onSubmit={(event) => {
                event.preventDefault()
                event.stopPropagation()
                if (!reason.trim()) return
                onOverride?.(reason.trim(), open)
                submit()
              }}
              onKeyDown={(event) => event.key === "Escape" && setReason(null)}
            >
              <label className="flex flex-col gap-1.5 px-1 text-ui font-medium">
                Why is it fine to send this?
                <Input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} placeholder="It is a test account" className="bg-card" />
              </label>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {overrideNote && <p className="min-w-0 flex-1 basis-40 px-1 text-caption text-muted-foreground">{overrideNote}</p>}
                <Button type="button" variant="ghost" size="sm" onClick={() => setReason(null)}>
                  Back
                </Button>
                <Button type="submit" size="sm" disabled={!reason.trim()}>
                  Send as it is
                </Button>
              </div>
            </form>
          ) : (
            (open.length > 1 || ((open.length > 0 || failed) && onOverride && !blocked.length)) && (
              <RunCardFooter>
                {onOverride && !blocked.length && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setReason("")}>
                    Send anyway
                  </Button>
                )}
                {open.length > 1 && (
                  <Button type="button" size="sm" onClick={() => replace(open)}>
                    Replace all {open.length}
                  </Button>
                )}
              </RunCardFooter>
            )
          )}
        </RunCard>
      )}
      {children}
      {field && (
        <ComposerOverlay field={field}>
          {marks.map((mark, index) => (
            <React.Fragment key={mark.start}>
              {value.slice(marks[index - 1]?.end ?? 0, mark.start)}
              {/* Alpha, because the tint lies over the text. */}
              <span
                data-tone={mark.tone}
                className="-mx-0.5 rounded-xs box-decoration-clone bg-warn/20 px-0.5 data-[tone=blocked]:bg-destructive/16 data-[tone=replaced]:bg-foreground/8"
              >
                {value.slice(mark.start, mark.end)}
              </span>
            </React.Fragment>
          ))}
          {value.slice(marks.at(-1)?.end ?? 0)}
        </ComposerOverlay>
      )}
    </div>
  )
}

export { RedactionReview, findSensitive }
export type { RedactionFinding, RedactionReplacement, RedactionReviewProps, RedactionStatus }
