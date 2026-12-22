"use client"

import * as React from "react"
import { DownloadIcon, FileIcon, HistoryIcon, PlayIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { formatDuration } from "@/components/ai/tool-call"
import { Button, buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type CodeRunStatus = "starting" | "running" | "input" | "done" | "error" | "timeout" | "memory" | "stopped"

type CodeRun = {
  status: CodeRunStatus
  /** The code this run used. When it differs from the code on screen, the output is marked as old. */
  code: string
  output?: { stream: "out" | "err"; text: string }[]
  /** What the program asks for while the status is `input`. */
  prompt?: string
  /** Seconds, once the run has ended. */
  duration?: number
  exitCode?: number
  /** The limit that ended the run, such as "30 s" or "512 MB". */
  limit?: string
  /** Line of the code that failed, counted from 1. */
  errorLine?: number
  /** Set when `output` holds only the last lines. */
  truncated?: { shown: number; total: number }
  files?: { name: string; size?: string; href?: string }[]
}

const ICON: Record<CodeRunStatus, Status> = {
  starting: "queued",
  running: "running",
  input: "waiting",
  done: "done",
  error: "failed",
  timeout: "failed",
  memory: "failed",
  stopped: "cancelled",
}

function describe({ status, exitCode, limit }: CodeRun) {
  switch (status) {
    case "starting":
      return "Starting"
    case "running":
      return "Running"
    case "input":
      return "Waiting for you"
    case "done":
      return "Done"
    case "error":
      return exitCode === undefined ? "Failed" : `Failed with exit code ${exitCode}`
    case "timeout":
      return limit ? `Stopped at the ${limit} limit` : "Took too long"
    case "memory":
      return limit ? `Ran out of memory at ${limit}` : "Ran out of memory"
    case "stopped":
      return "Stopped by you"
  }
}

type CodeRunnerProps = Omit<React.ComponentProps<"section">, "children" | "onInput"> & {
  code: string
  /** Makes the code editable. */
  onCodeChange?: (code: string) => void
  language?: string
  filename: string
  /** The latest run. Leave it out before the first one. */
  run?: CodeRun
  onRun?: (code: string) => void
  onStop?: () => void
  /** Receives what the person typed for `prompt`. */
  onInput?: (value: string) => void
  /** Adds Fix with agent after a failure. Receives the error output, or the reason the run ended. */
  onFix?: (error: string) => void
  onDownloadOutput?: () => void
  /** Charts, tables or images the run made. */
  children?: React.ReactNode
  stroke?: boolean
}

function CodeRunner({ code, onCodeChange, language = "python", filename, run, onRun, onStop, onInput, onFix, onDownloadOutput, children, stroke = true, className, ...props }: CodeRunnerProps) {
  const lines = useHighlightedCode(code, language)
  const outputRef = React.useRef<HTMLDivElement>(null)
  const runRef = React.useRef<HTMLButtonElement>(null)
  const follow = React.useRef(true)
  const [answer, setAnswer] = React.useState("")

  const active = run?.status === "starting" || run?.status === "running" || run?.status === "input"
  const failed = run?.status === "error" || run?.status === "timeout" || run?.status === "memory"
  const stale = !!run && !active && run.code !== code
  const output = run?.output ?? []
  const errors = output.filter((part) => part.stream === "err").map((part) => part.text).join("").trim()
  // The highlighter leaves out the empty line after a last line break, and the caret can stand on it.
  const rows = code.endsWith("\n") ? [...lines, ""] : lines

  // New output stays in view until the person scrolls up.
  React.useEffect(() => {
    if (active && follow.current && outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [active, run?.output])

  const start = () => {
    if (active || !code.trim()) return
    follow.current = true
    onRun?.(code)
  }

  return (
    <section data-slot="code-runner" data-status={run?.status ?? "idle"} aria-label={`Run ${filename}`} className={cn("@container flex w-full min-w-0 flex-col rounded-lg bg-card p-1.5 text-card-foreground", stroke && "shadow-ring", className)} {...props}>
      <div className="flex min-h-10 min-w-0 items-center gap-1 ps-3 pe-1 pb-1">
        <p className="min-w-0 flex-1 truncate font-mono text-ui font-medium">{filename}</p>
        <CopyButton value={code} />
        {(onRun || active) && (
          <Button ref={runRef} size="sm" variant={active ? "secondary" : "default"} disabled={active ? !onStop : !code.trim()} focusableWhenDisabled onClick={active ? onStop : start}>
            {active ? <SquareIcon data-icon="inline-start" className="fill-current" /> : <PlayIcon data-icon="inline-start" className="fill-current" />}
            {active ? "Stop" : stale || run ? "Run again" : "Run"}
          </Button>
        )}
      </div>

      <div className="scrollbar-thin max-h-80 overflow-auto rounded-md bg-wash-faint py-3 has-[textarea:focus-visible]:shadow-focus">
        {/* Both layers share one font size. Editable code is 16px on phones, so the page does not zoom in on focus. */}
        <div className={cn("flex min-w-max font-mono", onCodeChange ? "text-title/5 md:text-ui/5" : "text-ui/5")}>
          <div aria-hidden className="sticky left-0 z-1 shrink-0 bg-card bg-[linear-gradient(var(--color-wash-faint),var(--color-wash-faint))] ps-3 pe-3 text-end text-ink-52 tabular-nums select-none">
            {rows.map((_, index) => (
              <div key={index} className={cn(!stale && run?.errorLine === index + 1 && "text-destructive-ink")}>{index + 1}</div>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <pre aria-hidden={!!onCodeChange || undefined} className="[font:inherit]">
              {rows.map((line, index) => (
                <div key={index} className={cn("min-h-5 rounded-dot pe-4", !stale && run?.errorLine === index + 1 && "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)]")}>{line}</div>
              ))}
            </pre>
            {onCodeChange && (
              <textarea
                aria-label={`Code of ${filename}`}
                value={code}
                onChange={(event) => onCodeChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return
                  event.preventDefault()
                  start()
                }}
                wrap="off"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                className="absolute inset-0 size-full resize-none overflow-hidden border-0 bg-transparent p-0 text-transparent caret-foreground outline-none [font:inherit] selection:bg-[color-mix(in_srgb,var(--pt-pick)_28%,transparent)] selection:text-transparent"
              />
            )}
          </div>
        </div>
      </div>

      {!run && onRun && onCodeChange && (
        <p className="flex min-h-10 items-center gap-1.5 px-3 text-caption text-muted-foreground pointer-coarse:hidden"><Kbd>Ctrl</Kbd><Kbd>Enter</Kbd> runs the code while you edit</p>
      )}

      {run && (
        <div className="flex min-w-0 flex-col gap-3 px-3 pt-3 pb-2.5">
          <div className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            <p role="status" className="flex min-w-0 items-center gap-2 text-ui font-medium">
              <StatusIcon aria-hidden status={ICON[run.status]} />
              <span className="min-w-0">{describe(run)}</span>
              {run.duration !== undefined && !active && <span className="font-normal text-ink-3 tabular-nums">{formatDuration(run.duration)}</span>}
            </p>
            {stale && <p className="flex items-center gap-1.5 text-caption font-medium text-ink-3"><HistoryIcon aria-hidden className="size-3.5" />From before your edit</p>}
            {failed && onFix && !stale && (
              <Button size="sm" variant="secondary" className="ms-auto" onClick={() => { runRef.current?.focus(); onFix(errors || describe(run)) }}>Fix with agent</Button>
            )}
          </div>

          {run.truncated && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption text-muted-foreground">
              <span className="tabular-nums">Last {run.truncated.shown.toLocaleString("en-US")} of {run.truncated.total.toLocaleString("en-US")} lines</span>
              {onDownloadOutput && <Button size="xs" variant="ghost" onClick={onDownloadOutput}><DownloadIcon data-icon="inline-start" />Download all</Button>}
            </div>
          )}

          {output.length > 0 && (
            <div
              ref={outputRef}
              tabIndex={0}
              role="group"
              aria-label="Output"
              onScroll={(event) => {
                const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
                follow.current = scrollHeight - scrollTop - clientHeight < 24
              }}
              className={cn("scrollbar-thin -mx-1 max-h-56 overflow-y-auto rounded-xs px-1 font-mono text-ui/5 font-normal wrap-anywhere whitespace-pre-wrap outline-none focus-visible:shadow-focus", stale && "text-ink-3")}
            >
              {output.map((part, index) => <span key={index} className={cn(part.stream === "err" && !stale && "text-destructive-ink")}>{part.text}</span>)}
            </div>
          )}

          {run.status === "input" && onInput && (
            <form
              className="flex min-w-0 flex-col gap-1.5"
              onSubmit={(event) => {
                event.preventDefault()
                runRef.current?.focus()
                onInput(answer)
                setAnswer("")
              }}
            >
              <label className="flex min-w-0 flex-col gap-1.5 text-ui font-medium">
                {run.prompt ?? "The program is waiting for input"}
                <span className="flex min-w-0 gap-2">
                  <Input value={answer} onChange={(event) => setAnswer(event.target.value)} autoComplete="off" className="min-w-0 flex-1 font-mono" />
                  <Button type="submit">Send</Button>
                </span>
              </label>
            </form>
          )}

          {children && !active && <div className={cn("min-w-0 transition-opacity duration-[220ms] motion-reduce:transition-none", stale && "opacity-50")}>{children}</div>}

          {!!run.files?.length && !active && (
            <ul aria-label="Files" className="flex min-w-0 flex-wrap gap-2">
              {run.files.map((file) => {
                const content = <><FileIcon data-icon="inline-start" aria-hidden /><span className="min-w-0 truncate">{file.name}</span>{file.size && <span className="shrink-0 font-normal text-ink-3 tabular-nums">{file.size}</span>}</>
                const look = cn(buttonVariants({ variant: "secondary", size: "sm" }), "max-w-full")
                return <li key={file.name} className="min-w-0">{file.href ? <a href={file.href} download={file.name} className={look}>{content}</a> : <span className={cn(look, "pointer-events-none")}>{content}</span>}</li>
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

export { CodeRunner }
export type { CodeRunnerProps, CodeRun, CodeRunStatus }
