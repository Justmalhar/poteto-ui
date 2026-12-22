"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CircleCheckIcon, CircleSlashIcon, PlayIcon, ShieldXIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { POLICIES, SAMPLE_PROMPTS, runGuardrails, type GuardrailsConfig, type PolicyId, type RuleHit, type RuleResult } from "@/components/dashboard/guardrails-data"

const MARK: Record<PolicyId, string> = {
  pii: "bg-[color-mix(in_srgb,var(--chart-1)_20%,var(--card))]",
  jailbreak: "bg-[color-mix(in_srgb,var(--destructive)_18%,var(--card))]",
  topics: "bg-[color-mix(in_srgb,var(--pt-warn)_26%,var(--card))]",
  tools: "bg-wash-on",
}
const DOT: Record<PolicyId, string> = { pii: "bg-chart-1", jailbreak: "bg-destructive", topics: "bg-warn", tools: "bg-ink-36" }
const STATUS: Record<RuleResult["status"], { label: string; variant: "destructive" | "ok" | "secondary" | "outline" }> = {
  fired: { label: "Fired", variant: "destructive" },
  passed: { label: "Passed", variant: "ok" },
  off: { label: "Off", variant: "secondary" },
  skipped: { label: "Skipped", variant: "outline" },
}
const STEP_MS = 420
const title = (id: PolicyId) => POLICIES.find((p) => p.id === id)?.title ?? id

/** The prompt cut into plain runs and matched runs; a later hit that overlaps an earlier one is dropped. */
function segments(text: string, hits: RuleHit[]) {
  const sorted = [...hits].sort((a, b) => a.start - b.start)
  const out: { text: string; hit?: RuleHit }[] = []
  let at = 0
  for (const h of sorted) {
    if (h.start < at) continue
    if (h.start > at) out.push({ text: text.slice(at, h.start) })
    out.push({ text: text.slice(h.start, h.end), hit: h })
    at = h.end
  }
  if (at < text.length) out.push({ text: text.slice(at) })
  return out
}

function verdictOf(results: RuleResult[]) {
  const fired = (p: PolicyId) => results.some((r) => r.policy === p && r.status === "fired")
  if (fired("jailbreak") || fired("topics")) return { label: "Blocked before the model", Icon: ShieldXIcon, tone: "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))]", icon: "text-destructive" }
  if (fired("pii")) return { label: "Redacted, then sent", Icon: TriangleAlertIcon, tone: "bg-[color-mix(in_srgb,var(--pt-warn)_14%,var(--card))]", icon: "text-warn" }
  return { label: "Allowed through", Icon: CircleCheckIcon, tone: "bg-[color-mix(in_srgb,var(--pt-ok)_12%,var(--card))]", icon: "text-ok" }
}

type GuardrailsConsoleProps = { config: GuardrailsConfig; defaultPrompt?: string }

function GuardrailsConsole({ config, defaultPrompt = "" }: GuardrailsConsoleProps) {
  const reduce = useReducedMotion()
  const [prompt, setPrompt] = React.useState(defaultPrompt)
  const [run, setRun] = React.useState<{ text: string; results: RuleResult[] } | null>(null)
  const [step, setStep] = React.useState(0)
  const running = run !== null && step < run.results.length

  // One rule resolves per tick, so the check reads as a pass over the rules rather than an instant answer.
  React.useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setStep((s) => s + 1), STEP_MS)
    return () => clearTimeout(id)
  }, [running, step])

  const start = () => {
    const text = prompt.trim()
    if (!text) return
    setRun({ text, results: runGuardrails(text, config) })
    setStep(0)
  }

  const done = run ? run.results.slice(0, step) : []
  const hits = done.flatMap((r) => r.hits)
  const verdict = run && !running ? verdictOf(run.results) : null

  return (
    <DashboardPanel title="Test console" description="Type a prompt to see which rules fire on it with the current settings, saved or not. Nothing reaches a model.">
      <div className="flex flex-col gap-2">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              start()
            }
          }}
          aria-label="Prompt to check"
          placeholder="Paste a prompt, like one a user sent"
          className="min-h-20 text-ui md:text-ui"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-caption text-muted-foreground">Try</span>
          {SAMPLE_PROMPTS.map((p, i) => (
            <Button key={p} variant="secondary" size="xs" className="max-w-48 min-w-0" onClick={() => setPrompt(p)} aria-label={`Use sample prompt ${i + 1}: ${p}`}>
              <span className="truncate">{p}</span>
            </Button>
          ))}
          <Button size="sm" className="ml-auto" onClick={start} disabled={!prompt.trim() || running}>
            {running ? <Spinner aria-hidden className="size-3.5" /> : <PlayIcon aria-hidden data-icon="inline-start" />}
            {running ? "Checking" : "Run check"}
            <Kbd className="hidden bg-primary-foreground/15 text-primary-foreground @md/panel:inline-flex">Ctrl Enter</Kbd>
          </Button>
        </div>
      </div>

      {run && (
        <div className="@container/console grid items-start gap-3 @2xl/panel:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <ol aria-label="Rules" className="flex flex-col gap-px overflow-hidden rounded-md bg-wash shadow-ring">
            {run.results.map((r, i) => {
              const state = i < step ? r.status : i === step ? "checking" : "waiting"
              return (
                <li key={r.policy} className="flex items-center gap-2.5 bg-card px-3 py-2.5">
                  <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[r.policy], state === "waiting" && "opacity-30")} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ui font-medium">{title(r.policy)}</span>
                    <span className="truncate text-caption text-muted-foreground">{i < step ? r.note : state === "checking" ? "Checking" : "Waiting"}</span>
                  </span>
                  {state === "checking" ? (
                    <Spinner aria-label="Checking" className="size-3.5" />
                  ) : state === "waiting" ? null : (
                    <Badge variant={STATUS[r.status].variant}>
                      {r.status === "off" && <CircleSlashIcon aria-hidden />}
                      {STATUS[r.status].label}
                      {r.hits.length > 1 && <span className="tabular-nums">{r.hits.length}</span>}
                    </Badge>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="flex min-w-0 flex-col gap-3">
            <div aria-live="polite" className="min-h-10">
              <AnimatePresence mode="wait" initial={false}>
                {verdict ? (
                  <motion.p
                    key="verdict"
                    initial={{ opacity: 0, y: reduce ? 0 : 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={cn("flex h-10 items-center gap-2 rounded-sm px-3 text-ui font-medium", verdict.tone)}
                  >
                    <verdict.Icon aria-hidden className={cn("size-4 shrink-0", verdict.icon)} />
                    {verdict.label}
                  </motion.p>
                ) : (
                  <motion.p key="wait" exit={{ opacity: 0 }} className="flex h-10 items-center rounded-sm bg-wash-faint px-3 text-ui text-muted-foreground">
                    <span className="text-shimmer">Running {run.results.length} rules</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <figure className="flex flex-col gap-2 rounded-md p-3 shadow-ring">
              <figcaption className="text-caption text-muted-foreground">{hits.length ? `${hits.length} matched span${hits.length === 1 ? "" : "s"}` : "Prompt"}</figcaption>
              <p className="text-ui break-words whitespace-pre-wrap">
                {segments(run.text, hits).map((s, i) =>
                  s.hit ? (
                    <mark key={i} title={`${title(s.hit.policy)}: ${s.hit.rule}`} className={cn("rounded-xs px-0.5 text-foreground transition-colors duration-[220ms]", MARK[s.hit.policy])}>
                      {s.text}
                      <span className="sr-only"> (matched {s.hit.rule})</span>
                    </mark>
                  ) : (
                    <React.Fragment key={i}>{s.text}</React.Fragment>
                  ),
                )}
              </p>
              {hits.length > 0 && (
                <ul aria-label="Matches" className="flex flex-wrap gap-1.5 pt-1">
                  {hits.map((h, i) => (
                    <li key={i} className="inline-flex h-6 max-w-full items-center gap-1.5 rounded-full bg-wash px-2.5 text-caption">
                      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[h.policy])} />
                      <span className="truncate">{h.rule}</span>
                    </li>
                  ))}
                </ul>
              )}
            </figure>
          </div>
        </div>
      )}
    </DashboardPanel>
  )
}

export { GuardrailsConsole }
