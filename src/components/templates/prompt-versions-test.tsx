"use client"

import * as React from "react"
import { PlayIcon, SquareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { CodeBlock } from "@/components/ai/code-block"
import { MarkdownText } from "@/components/ai/markdown-text"
import { advanceWords } from "@/components/templates/stream-words"
import { replyFor, type ManagedPrompt, type PromptVersion } from "@/components/templates/prompt-versions-data"

type Run = { text: string; shown: number; status: "thinking" | "streaming" | "done" | "stopped"; version: number; latency: number }

const THINK_MS = 600
const TICK_MS = 45
const secs = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = new Intl.NumberFormat("en-US")

function PromptVersionsTest({ prompt, version }: { prompt: ManagedPrompt; version: PromptVersion }) {
  const id = React.useId()
  const [input, setInput] = React.useState(prompt.sample)
  const [run, setRun] = React.useState<Run | null>(null)
  const busy = run?.status === "thinking" || run?.status === "streaming"

  React.useEffect(() => {
    if (!run || (run.status !== "thinking" && run.status !== "streaming")) return
    const timer = setTimeout(
      () =>
        setRun((r) => {
          if (!r) return r
          const shown = advanceWords(r.text, r.shown, 2)
          return { ...r, shown, status: shown >= r.text.length ? "done" : "streaming" }
        }),
      run.status === "thinking" ? THINK_MS : TICK_MS
    )
    return () => clearTimeout(timer)
  }, [run])

  const start = () => {
    if (!input.trim()) return
    setRun({ text: replyFor(prompt, version), shown: 0, status: "thinking", version: version.n, latency: version.eval.latency })
  }

  const json = run?.text.trimStart().startsWith("{")
  const visible = run ? run.text.slice(0, run.shown) : ""

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-input`} className="text-ui font-medium text-foreground">
          Sample input
        </label>
        <Textarea
          id={`${id}-input`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              start()
            }
          }}
          className="min-h-24 font-mono text-ui md:text-ui"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={busy ? () => setRun((r) => r && { ...r, status: "stopped" }) : start} disabled={!busy && !input.trim()}>
          {busy ? <SquareIcon aria-hidden data-icon="inline-start" className="fill-current" /> : <PlayIcon aria-hidden data-icon="inline-start" className="fill-current" />}
          {busy ? "Stop" : `Run v${version.n}`}
        </Button>
        <span className="text-caption text-muted-foreground">Runs this version on the sample. Nothing is saved.</span>
      </div>
      {run && (
        <section aria-label={`Output from v${run.version}`} aria-live="polite" aria-busy={busy} className="flex flex-col gap-2 rounded-lg bg-wash-faint p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-caption font-medium text-muted-foreground">Output from v{run.version}</h3>
            {run.status === "done" && (
              <span className="animate-in fade-in-0 text-caption text-muted-foreground tabular-nums duration-[220ms] motion-reduce:animate-none">
                {num.format(Math.ceil(run.text.length / 4))} tokens in {secs.format(run.latency / 1000)}s
              </span>
            )}
            {run.status === "stopped" && <span className="text-caption text-muted-foreground">Stopped</span>}
          </div>
          {run.status === "thinking" ? (
            <AgentThinking label={`v${run.version} is running`} />
          ) : json ? (
            <CodeBlock code={visible} language="json" showHeader={false} wrap className="bg-card" />
          ) : (
            <MarkdownText text={visible} streaming={run.status === "streaming"} />
          )}
        </section>
      )}
    </div>
  )
}

export { PromptVersionsTest }
