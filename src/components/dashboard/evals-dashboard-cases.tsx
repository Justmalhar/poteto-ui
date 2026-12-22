"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { wordDiff, type EvalCase } from "@/components/dashboard/evals-dashboard-data"

type CaseResult = { output: string; score: number; reasoning: string }
type CasePhase = "idle" | "queued" | "running" | "done"

function Diff({ expected, output }: { expected: string; output: string }) {
  const parts = wordDiff(expected, output)
  const changed = parts.some((p) => p.type !== "same")
  return (
    <p className="font-mono text-caption/5 wrap-break-word whitespace-pre-wrap">
      {!changed && <span className="mr-2 text-muted-foreground">No difference.</span>}
      {parts.map((p, i) =>
        p.type === "same" ? (
          <span key={i}>{p.text}</span>
        ) : p.type === "del" ? (
          <del key={i} className="mx-px rounded-dot px-0.5 bg-[color-mix(in_srgb,var(--destructive)_16%,var(--card))] text-foreground decoration-destructive">
            {p.text}
          </del>
        ) : (
          <ins key={i} className="mx-px rounded-dot px-0.5 bg-[color-mix(in_srgb,var(--pt-ok)_18%,var(--card))] text-foreground no-underline">
            {p.text}
          </ins>
        )
      )}
    </p>
  )
}

function CaseRow({ c, result, threshold, phase }: { c: EvalCase; result: CaseResult; threshold: number; phase: CasePhase }) {
  const [open, setOpen] = React.useState(false)
  const pass = result.score >= threshold
  const panelId = `case-${c.id}`
  return (
    <>
      <TableRow className={cn("cursor-pointer", phase === "queued" && "opacity-60")} onClick={() => setOpen((o) => !o)}>
        <TableCell className="w-8 pr-0">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`${open ? "Hide" : "Show"} details for ${c.id}`}
            onClick={(e) => {
              e.stopPropagation()
              setOpen((o) => !o)
            }}
            className="press hit-area -ml-1 flex size-6 items-center justify-center rounded-full text-ink-3 outline-none hover:bg-wash hover:text-foreground focus-visible:shadow-focus"
          >
            <ChevronRightIcon aria-hidden className={cn("size-4 transition-transform duration-[260ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90")} />
          </button>
        </TableCell>
        <TableCell className="max-w-56 truncate font-medium">{c.input}</TableCell>
        <TableCell className="max-w-56 truncate text-muted-foreground">{c.expected}</TableCell>
        <TableCell className="max-w-56 truncate text-muted-foreground">{result.output}</TableCell>
        <TableCell className="text-right font-mono text-caption tabular-nums">
          {phase === "running" ? <Spinner aria-label="Scoring" className="ml-auto size-3.5" /> : result.score.toFixed(2)}
        </TableCell>
        <TableCell>
          {phase === "queued" ? (
            <Badge variant="secondary">Queued</Badge>
          ) : phase === "running" ? (
            <Badge variant="secondary">Running</Badge>
          ) : (
            <Badge variant={pass ? "ok" : "destructive"}>{pass ? "Pass" : "Fail"}</Badge>
          )}
        </TableCell>
      </TableRow>
      {open && (
        <TableRow id={panelId} className="bg-wash-faint hover:bg-wash-faint">
          <TableCell colSpan={6} className="whitespace-normal">
            <div className="grid gap-4 py-2 @3xl:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-caption text-muted-foreground">Input</span>
                <p className="text-ui">{c.input}</p>
                <span className="mt-2 text-caption text-muted-foreground">Expected versus output</span>
                <Diff expected={c.expected} output={result.output} />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-caption text-muted-foreground">Judge reasoning</span>
                <p className="text-ui font-normal">{result.reasoning}</p>
                <span className="text-caption text-muted-foreground">
                  Score <span className="font-mono text-foreground tabular-nums">{result.score.toFixed(2)}</span> against a threshold of{" "}
                  <span className="font-mono text-foreground tabular-nums">{threshold.toFixed(2)}</span>
                </span>
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

function EvalCasesTable({
  cases,
  results,
  phases,
  threshold,
}: {
  cases: EvalCase[]
  results: Record<string, CaseResult>
  phases: Record<string, CasePhase>
  threshold: number
}) {
  return (
    <div className="-mx-3">
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-8 pr-0">
              <span className="sr-only">Expand</span>
            </TableHead>
            <TableHead>Input</TableHead>
            <TableHead>Expected</TableHead>
            <TableHead>Output</TableHead>
            <TableHead className="text-right">Score</TableHead>
            <TableHead className="w-24">Result</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cases.map((c) => (
            <CaseRow key={c.id} c={c} result={results[c.id]} threshold={threshold} phase={phases[c.id] ?? "idle"} />
          ))}
          {cases.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="py-6 text-center text-muted-foreground">
                No cases match this search
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export { EvalCasesTable }
export type { CaseResult, CasePhase }
