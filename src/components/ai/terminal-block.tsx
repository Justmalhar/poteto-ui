"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, TerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
type TerminalStatus = "running" | "ok" | "error"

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
  const code = exitCode ?? (status === "ok" ? 0 : 1)
  return (
    <Badge variant={status === "ok" ? "ok" : "destructive"} aria-live="polite" className="font-mono tabular-nums">
      Exit {code}
    </Badge>
  )
}

type TerminalBlockProps = Omit<React.ComponentProps<typeof CodeBlock>, "children"> & {
  command: string
  lines: TerminalLine[]
  status?: TerminalStatus
  exitCode?: number
  duration?: number
  collapseAfter?: number
}

function TerminalBlock({
  command,
  lines,
  status = "ok",
  exitCode,
  duration,
  collapseAfter = 12,
  className,
  ...props
}: TerminalBlockProps) {
  const reduce = useReducedMotion()
  const [expanded, setExpanded] = React.useState(false)
  const contentRef = React.useRef<HTMLPreElement>(null)
  const long = lines.length > collapseAfter
  const collapsed = long && !expanded

  React.useEffect(() => {
    const content = contentRef.current
    if (content && status === "running") content.scrollTop = content.scrollHeight
  }, [lines.length, status])

  const transcript = [`$ ${command}`, ...lines.map(lineText)].join("\n")

  return (
    <CodeBlock
      data-slot="terminal-block"
      data-status={status}
      variant="default"
      className={cn("not-prose", className)}
      {...props}
    >
      <CodeBlockHeader>
        <TerminalIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
        <span className="min-w-0 flex-1 truncate font-mono text-caption text-foreground">
          <span aria-hidden className="text-muted-foreground">$ </span>
          {command}
        </span>
        {status !== "running" && duration !== undefined && (
          <span className="font-mono text-caption text-muted-foreground tabular-nums">{formatDuration(duration)}</span>
        )}
        <TerminalStatusPill status={status} exitCode={exitCode} />
        <CodeBlockActions className="ms-0">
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
              className={cn(tone === "error" && "text-destructive-ink", tone === "muted" && "text-muted-foreground")}
            >
              <motion.span initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.16, ease: "easeOut" }}>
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
