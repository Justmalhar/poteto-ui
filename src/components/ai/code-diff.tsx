"use client"

import * as React from "react"
import { ChevronRightIcon, FileCodeIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@/components/ui/code-block"

type DiffLine = { type: "context" | "added" | "removed"; text: string }
type FileDiff = { path: string; language?: string; lines: DiffLine[] }
type NumberedLine = DiffLine & { old?: number; new?: number }

const countLines = (diff: FileDiff, type: DiffLine["type"]) => diff.lines.filter((line) => line.type === type).length

function DiffStat({ added, removed, className }: { added: number; removed: number; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 gap-1.5 font-mono text-caption tabular-nums", className)}>
      <span aria-hidden className={added ? "text-ok" : "text-muted-foreground"}>{MARK.added}{added}</span>
      <span aria-hidden className={removed ? "text-destructive" : "text-muted-foreground"}>{MARK.removed}{removed}</span>
      <span className="sr-only">
        {added} lines added, {removed} removed
      </span>
    </span>
  )
}

function numberLines(lines: DiffLine[], oldStart: number, newStart: number): NumberedLine[] {
  let o = oldStart
  let n = newStart
  return lines.map((line) => ({
    ...line,
    old: line.type === "added" ? undefined : o++,
    new: line.type === "removed" ? undefined : n++,
  }))
}

// Pairs each run of removed lines with the added run after it, so a changed line sits beside its replacement.
function pairLines(lines: NumberedLine[]) {
  const rows: [NumberedLine | null, NumberedLine | null][] = []
  for (let i = 0; i < lines.length; ) {
    if (lines[i].type === "context") {
      rows.push([lines[i], lines[i]])
      i++
      continue
    }
    const removed: NumberedLine[] = []
    const added: NumberedLine[] = []
    while (i < lines.length && lines[i].type === "removed") removed.push(lines[i++])
    while (i < lines.length && lines[i].type === "added") added.push(lines[i++])
    for (let k = 0; k < Math.max(removed.length, added.length); k++) rows.push([removed[k] ?? null, added[k] ?? null])
  }
  return rows
}

const variantOf = (type: DiffLine["type"]) => (type === "context" ? "default" : type)
const MARK = { context: " ", added: "+", removed: "\u2212" }

// Direction marks and zero width characters. They can make a line read one way and run another.
const HIDDEN = /([\u061c\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff])/

/** The text of one line, with characters nobody could see spelled out. */
function DiffText({ text }: { text: string }) {
  if (!HIDDEN.test(text)) return text
  return text.split(HIDDEN).map((part, index) =>
    index % 2 ? (
      <mark key={index} title="Hidden character" className="mx-px rounded-dot bg-warn px-1 text-meta text-black select-none">
        U+{part.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}
      </mark>
    ) : (
      part
    )
  )
}

function Gutter({ value }: { value?: number }) {
  return <span className="inline-block w-[4ch] shrink-0 pe-[1ch] text-end text-ink-52 select-none">{value ?? ""}</span>
}

function SplitSide({ rows, side, label }: { rows: ReturnType<typeof pairLines>; side: 0 | 1; label: string }) {
  return (
    <pre aria-label={label} tabIndex={0} className="min-w-0 scrollbar-thin overflow-x-auto py-2 font-mono text-ui leading-5 outline-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
      <code className="grid min-w-max">
        {rows.map((row, index) => {
          const line = row[side]
          return (
            <span
              key={index}
              data-variant={line ? variantOf(line.type) : "empty"}
              className="flex min-h-lh px-2 data-[variant=added]:bg-[color-mix(in_srgb,var(--pt-ok)_10%,transparent)] data-[variant=empty]:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)] data-[variant=removed]:bg-[color-mix(in_srgb,var(--destructive)_10%,transparent)]"
            >
              <Gutter value={line ? (side === 0 ? line.old : line.new) : undefined} />
              <span className={cn("w-[2ch] shrink-0 select-none", line?.type === "added" ? "text-ok" : "text-destructive")}>{line && line.type !== "context" ? MARK[line.type] : " "}</span>
              <span>{line?.text ? <DiffText text={line.text} /> : "\n"}</span>
            </span>
          )
        })}
      </code>
    </pre>
  )
}

type FileDiffViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  diff: FileDiff
  lineNumbers?: boolean
  oldStart?: number
  newStart?: number
  split?: boolean
  collapsible?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function FileDiffView({
  diff,
  lineNumbers = true,
  oldStart = 1,
  newStart = 1,
  split = false,
  collapsible = true,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  ...props
}: FileDiffViewProps) {
  const id = React.useId()
  const [inner, setInner] = React.useState(defaultOpen)
  const open = !collapsible || (openProp ?? inner)
  const lines = numberLines(diff.lines, oldStart, newStart)
  const title = (
    <>
      <FileCodeIcon aria-hidden />
      {diff.path}
    </>
  )

  return (
    <CodeBlock data-file-diff="" data-open={open || undefined} className={cn(split && "@container", className)} {...props}>
      <CodeBlockHeader className={cn(collapsible && !open && "pb-1.5")}>
        {collapsible ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? `${id}-body` : undefined}
            onClick={() => {
              setInner(!open)
              onOpenChange?.(!open)
            }}
            className="-ms-1.5 flex min-w-0 items-center gap-1 rounded-xs px-1.5 py-0.5 outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none"
          >
            <ChevronRightIcon aria-hidden className={cn("size-3.5 shrink-0 text-ink-3 transition-transform duration-[160ms] motion-reduce:transition-none", open && "rotate-90")} />
            <CodeBlockTitle>{title}</CodeBlockTitle>
          </button>
        ) : (
          <CodeBlockTitle>{title}</CodeBlockTitle>
        )}
        <DiffStat added={countLines(diff, "added")} removed={countLines(diff, "removed")} className="ms-auto" />
      </CodeBlockHeader>
      {open && (
        <>
          {/* No edge fade: it would cut the added and removed bands short of the block's edge. */}
          <CodeBlockContent id={`${id}-body`} style={{ maskImage: "none" }} className={cn(split && "@2xl:hidden")}>
            {lines.map((line, index) => (
              <CodeBlockLine key={index} variant={variantOf(line.type)} className={cn(lineNumbers && "after:content-none")}>
                {lineNumbers ? (
                  <span className="flex">
                    <Gutter value={line.old} />
                    <Gutter value={line.new} />
                    <span className={cn("w-[2ch] shrink-0 select-none", line.type === "added" ? "text-ok" : "text-destructive")}>{MARK[line.type]}</span>
                    <span>{line.text ? <DiffText text={line.text} /> : "\n"}</span>
                  </span>
                ) : (
                  <DiffText text={line.text} />
                )}
              </CodeBlockLine>
            ))}
          </CodeBlockContent>
          {split && (
            <div className="hidden grid-cols-2 gap-px bg-rule @2xl:grid [&>pre]:bg-muted">
              <SplitSide rows={pairLines(lines)} side={0} label={`${diff.path} before`} />
              <SplitSide rows={pairLines(lines)} side={1} label={`${diff.path} after`} />
            </div>
          )}
        </>
      )}
    </CodeBlock>
  )
}

export { FileDiffView, DiffStat, DiffText, pairLines }
export type { FileDiffViewProps, FileDiff, DiffLine }
