"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, CornerDownLeftIcon, HandIcon, SquareIcon, TerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
} from "@/components/ui/code-block"
import { formatDuration } from "@/components/ai/tool-call"

type TerminalLine = string | { text: string; tone?: "error" | "muted" }
type TerminalStatus = "running" | "waiting" | "stopped" | "ok" | "error"

const LINE_PX = 20

function lineText(line: TerminalLine) {
  return typeof line === "string" ? line : line.text
}

function TerminalStatusPill({ status, exitCode }: { status: TerminalStatus; exitCode?: number }) {
  if (status === "running") {
    return (
      <Badge variant="secondary" aria-live="polite" className="bg-card">
        <Spinner aria-hidden className="size-3" />
        Running
      </Badge>
    )
  }
  if (status === "waiting") {
    return (
      <Badge variant="secondary" aria-live="polite" className="bg-card">
        <HandIcon aria-hidden className="text-warn" />
        Needs input
      </Badge>
    )
  }
  if (status === "stopped") {
    return (
      <Badge variant="secondary" aria-live="polite" className="bg-card">
        <SquareIcon aria-hidden className="text-ink-3" />
        Stopped
      </Badge>
    )
  }
  const code = exitCode ?? (status === "ok" ? 0 : 1)
  return (
    <Badge variant={status === "ok" ? "ok" : "destructive"} aria-live="polite" className="font-mono tabular-nums">
      Exit {code}
    </Badge>
  )
}

function TerminalInput({ prompt, answers, secret, onInput }: { prompt: string; answers?: string[]; secret: boolean; onInput: (text: string) => void }) {
  const id = React.useId()
  const [draft, setDraft] = React.useState("")
  const send = (text: string) => {
    setDraft("")
    onInput(text)
  }
  return (
    <form
      data-slot="terminal-input"
      onSubmit={(event) => {
        event.preventDefault()
        send(draft)
      }}
      className="mx-2 mb-2 flex min-w-0 flex-col gap-2 rounded-sm bg-card p-2 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none"
    >
      <p id={id} className="px-1 font-mono text-caption wrap-anywhere text-foreground">
        {prompt}
      </p>
      {answers ? (
        <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1.5">
          {answers.map((answer) => (
            <Button key={answer} type="button" variant="secondary" size="sm" className="font-mono" onClick={() => send(answer)}>
              {answer}
            </Button>
          ))}
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-1.5">
          <Input
            aria-labelledby={id}
            type={secret ? "password" : "text"}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete={secret ? "new-password" : "off"}
            autoCapitalize="off"
            spellCheck={false}
            className="h-7 min-w-0 flex-1 rounded-xs px-2 font-mono md:text-ui pointer-coarse:h-11"
          />
          <Button type="submit" size="sm">
            Send
            <CornerDownLeftIcon data-icon="inline-end" aria-hidden />
          </Button>
        </div>
      )}
    </form>
  )
}

type TerminalBlockProps = Omit<React.ComponentProps<typeof CodeBlock>, "children"> & {
  command: string
  lines: TerminalLine[]
  status?: TerminalStatus
  exitCode?: number
  duration?: number
  collapseAfter?: number
  /** The question the command is waiting on, such as "Overwrite dist? (y/N)". Shown while status is waiting. */
  prompt?: string
  /** Sends what the person typed or picked. Without it, the question shows with no field. */
  onInput?: (text: string) => void
  /** Offers these as buttons instead of a text field. */
  answers?: string[]
  /** Hides what is typed, for a password or a token. */
  secret?: boolean
  /** Adds a Stop button while the command is running or waiting. */
  onStop?: () => void
  /** Stop was pressed and the command has not ended yet. */
  stopping?: boolean
}

function TerminalBlock({
  command,
  lines,
  status = "ok",
  exitCode,
  duration,
  collapseAfter = 12,
  prompt,
  onInput,
  answers,
  secret = false,
  onStop,
  stopping = false,
  className,
  ...props
}: TerminalBlockProps) {
  const reduce = useReducedMotion()
  const [expanded, setExpanded] = React.useState(false)
  const contentRef = React.useRef<HTMLPreElement>(null)
  const long = lines.length > collapseAfter
  const waiting = status === "waiting"
  const live = status === "running" || waiting
  const collapsed = long && !expanded

  React.useEffect(() => {
    const content = contentRef.current
    if (content && (status === "running" || status === "waiting")) content.scrollTop = content.scrollHeight
  }, [lines.length, status])

  const transcript = [`$ ${command}`, ...lines.map(lineText)].join("\n")

  return (
    <CodeBlock
      data-slot="terminal-block"
      data-status={status}
      variant="default"
      className={cn("not-prose", (onStop || waiting) && "@container", className)}
      {...props}
    >
      {/* With a question or a Stop button the row gets crowded, so a narrow block gives the command a line of its own. */}
      <CodeBlockHeader className={cn((onStop || waiting) && "@max-sm:flex-wrap @max-sm:gap-y-1 @max-sm:pt-2.5")}>
        <TerminalIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
        <span className={cn("min-w-0 flex-1 truncate font-mono text-caption text-foreground", (onStop || waiting) && "@max-sm:basis-[calc(100%-2rem)]")}>
          <span aria-hidden className="text-muted-foreground">$ </span>
          {command}
        </span>
        {!live && duration !== undefined && (
          <span className="font-mono text-caption text-muted-foreground tabular-nums">{formatDuration(duration)}</span>
        )}
        <TerminalStatusPill status={status} exitCode={exitCode} />
        <CodeBlockActions className={cn("ms-0", (onStop || waiting) && "@max-sm:ms-auto")}>
          {live && onStop && (
            <Button variant="outline" size="xs" disabled={stopping} onClick={onStop} aria-label={stopping ? "Stopping" : `Stop ${command}`}>
              <SquareIcon data-icon="inline-start" aria-hidden className="size-2.5 fill-current" />
              {stopping ? "Stopping" : "Stop"}
            </Button>
          )}
          <CodeBlockCopyButton value={transcript} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        ref={contentRef}
        aria-live={status === "running" ? "off" : undefined}
        className="transition-[max-height] duration-[420ms] ease-fold motion-reduce:transition-none"
        style={{ maxHeight: long ? (collapsed ? collapseAfter : lines.length + 1) * LINE_PX + 24 : undefined }}
      >
        {lines.map((line, index) => {
          const tone = typeof line === "string" ? undefined : line.tone
          return (
            <CodeBlockLine
              key={index}
              className={cn(tone === "error" && "text-destructive-ink", tone === "muted" && "text-ink-3")}
            >
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}>
                {lineText(line)}
              </motion.span>
            </CodeBlockLine>
          )
        })}
        {status === "running" && (
          <CodeBlockLine>
            <span aria-hidden className="inline-block h-[1em] w-[7px] translate-y-[3px] rounded-dot bg-foreground animate-blink motion-reduce:animate-none" />
          </CodeBlockLine>
        )}
      </CodeBlockContent>
      {waiting && prompt && onInput && (
        <TerminalInput
          prompt={prompt}
          answers={answers}
          secret={secret}
          onInput={(text) => {
            // The field goes away once the command moves on, so focus waits on the output.
            contentRef.current?.focus({ preventScroll: true })
            onInput(text)
          }}
        />
      )}
      {waiting && prompt && !onInput && <p className="px-3 pb-3 font-mono text-caption wrap-anywhere">{prompt}</p>}
      {long && (
        <CodeBlockFooter>
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="-ms-2.5 text-muted-foreground hover:text-foreground"
          >
            {expanded ? "Collapse" : `Show all ${lines.length} lines`}
            <ChevronDownIcon
              data-icon="inline-end"
              aria-hidden
              className={cn("transition-transform duration-[260ms] ease-out-soft motion-reduce:transition-none", expanded && "rotate-180")}
            />
          </Button>
        </CodeBlockFooter>
      )}
    </CodeBlock>
  )
}

export { TerminalBlock, TerminalStatusPill }
export type { TerminalBlockProps, TerminalLine, TerminalStatus }
