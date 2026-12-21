"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/ai/code-block"
import { StreamingCaret } from "@/components/ai/streaming-text"

type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; code: string; open: boolean }
  | { type: "quote"; blocks: Block[] }
  | { type: "list"; ordered: boolean; start: number; items: Block[][] }
  | { type: "table"; head: string[]; rows: string[][]; align: ("left" | "center" | "right" | undefined)[] }
  | { type: "rule" }

const FENCE = /^( {0,3})(`{3,}(?!`)|~{3,}(?!~))[ \t]*(.*)$/
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/
const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/

const indentOf = (line: string) => line.match(/^\s*/)![0].length
const splitRow = (line: string) =>
  line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim())

function matchFence(line: string) {
  const fence = line.match(FENCE)
  if (fence?.[2][0] === "`" && fence[3].includes("`")) return null
  return fence
}

function startsBlock(line: string, next?: string) {
  return (
    !!matchFence(line) ||
    HEADING.test(line) ||
    RULE.test(line) ||
    LIST_ITEM.test(line) ||
    /^\s*>/.test(line) ||
    (line.includes("|") && next !== undefined && TABLE_SEP.test(next))
  )
}

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n")
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    const fence = matchFence(line)
    if (fence) {
      const [, indent, marker, info] = fence
      const closer = new RegExp("^ {0,3}" + marker[0] + "{" + marker.length + ",}[ \\t]*$")
      const body: string[] = []
      i++
      while (i < lines.length && !closer.test(lines[i])) {
        const line = lines[i++]
        const spaces = line.match(/^ */)![0].length
        body.push(line.slice(Math.min(indent.length, spaces)))
      }
      const open = i >= lines.length
      if (!open) i++
      blocks.push({ type: "code", language: info.trim().split(/\s+/, 1)[0] || "text", code: body.join("\n"), open })
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2] })
      i++
      continue
    }

    if (RULE.test(line)) {
      blocks.push({ type: "rule" })
      i++
      continue
    }

    if (/^\s*>/.test(line)) {
      const body: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""))
      blocks.push({ type: "quote", blocks: parseBlocks(body.join("\n")) })
      continue
    }

    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
      const head = splitRow(line)
      const align = splitRow(lines[i + 1]).map((cell) =>
        cell.startsWith(":") && cell.endsWith(":") ? "center" : cell.endsWith(":") ? "right" : cell.startsWith(":") ? "left" : undefined
      )
      const rows: string[][] = []
      i += 2
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(splitRow(lines[i++]))
      blocks.push({ type: "table", head, rows, align })
      continue
    }

    const item = line.match(LIST_ITEM)
    if (item) {
      const base = item[1].length
      const ordered = /\d/.test(item[2])
      const items: string[][] = []
      while (i < lines.length) {
        const current = lines[i]
        const match = current.match(LIST_ITEM)
        if (match && match[1].length === base && /\d/.test(match[2]) === ordered) {
          items.push([match[3]])
        } else if (current.trim() && indentOf(current) > base) {
          items[items.length - 1].push(current.slice(Math.min(indentOf(current), base + 2)))
        } else if (!current.trim() && lines[i + 1] && indentOf(lines[i + 1]) > base) {
          items[items.length - 1].push("")
        } else break
        i++
      }
      blocks.push({ type: "list", ordered, start: ordered ? parseInt(item[2], 10) : 1, items: items.map((lines) => parseBlocks(lines.join("\n"))) })
      continue
    }

    const body = [line.trim()]
    i++
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) body.push(lines[i++].trim())
    blocks.push({ type: "paragraph", text: body.join("\n") })
  }

  return blocks
}

const INLINE =
  /(`+)([^`]+?)\1|\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\*(?!\s)(.+?)\*|(?<![\w])_(?!\s)(.+?)_(?![\w])|\[([^\]\n]+)\]\(|(https?:\/\/[^\s<>]+)/gi

const safeHref = (href: string) => (/^(https?:|mailto:|\/|#)/i.test(href) ? href : undefined)

function linkEnd(text: string, start: number) {
  let depth = 0
  for (let i = start; i < text.length; i++) {
    const char = text[i]
    if (/\s/.test(char)) break
    if (char === "(") depth++
    if (char === ")") {
      if (depth === 0) return i
      depth--
    }
  }
  return -1
}

function trimBareUrl(url: string) {
  const hostStart = url.indexOf("://") + 3
  let depth = 0
  let end = url.length
  for (let i = hostStart; i < url.length; i++) {
    if (url[i] === "(") depth++
    if (url[i] === ")") {
      if (depth === 0) {
        end = i
        break
      }
      depth--
    }
  }
  const trimmed = url.slice(0, end).replace(/[.,:;'"!?\]]+$/, "")
  return trimmed.length > hostStart ? trimmed : undefined
}

function renderInline(text: string, key = "i", links = true): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  const tokens = new RegExp(INLINE)
  let last = 0
  let match
  while ((match = tokens.exec(text))) {
    const index = match.index
    const k = key + "-" + index
    const [, , code, strong, strongAlt, del, em, emAlt, label, bare] = match
    let end = tokens.lastIndex
    let href = bare ? trimBareUrl(bare) : undefined
    if (label !== undefined) {
      const close = linkEnd(text, end)
      if (close < 0) {
        tokens.lastIndex = index + 1
        continue
      }
      href = text.slice(end, close)
      end = close + 1
    } else if (bare && href) {
      end = index + href.length
    }

    if (index > last) nodes.push(text.slice(last, index))
    if (code !== undefined) {
      nodes.push(
        <code key={k} className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[0.867em]">
          {code}
        </code>
      )
    } else if (strong ?? strongAlt) {
      nodes.push(<strong key={k} className="font-semibold">{renderInline(strong ?? strongAlt, k, links)}</strong>)
    } else if (del) {
      nodes.push(<del key={k} className="text-muted-foreground">{renderInline(del, k, links)}</del>)
    } else if (em ?? emAlt) {
      nodes.push(<em key={k}>{renderInline(em ?? emAlt, k, links)}</em>)
    } else {
      const url = links && href ? safeHref(href) : undefined
      const children = label !== undefined ? renderInline(label, k, false) : href ?? bare
      nodes.push(
        url ? (
          <a
            key={k}
            href={url}
            target={/^https?:/i.test(url) ? "_blank" : undefined}
            rel="noreferrer"
            className="rounded-dot text-signal underline decoration-[color-mix(in_srgb,var(--pt-signal)_40%,transparent)] underline-offset-3 outline-none transition-colors duration-[160ms] hover:decoration-current focus-visible:shadow-focus motion-reduce:transition-none"
          >
            {children}
          </a>
        ) : (
          <React.Fragment key={k}>{children}</React.Fragment>
        )
      )
    }
    last = end
    tokens.lastIndex = end
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

// A cell that reads as a quantity: an optional sign or currency, digits, then an optional unit.
const NUMERIC = /^[-+\u2212~]?[$\u20ac\u00a3\u00a5]?\d[\d,.\s]*(%|[KMBkmb]|x|ms|s)?$/

const EDGE_FADE = "24px"

// Text cells wrap first. Only when the table still does not fit does it scroll, with the clipped edge faded as a cue.
function TableScroll({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const start = el.scrollLeft > 1
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    el.addEventListener("scroll", update, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener("scroll", update)
    }
  }, [])

  const mask =
    edges.start || edges.end
      ? `linear-gradient(to right, ${edges.start ? "transparent" : "black"}, black ${EDGE_FADE}, black calc(100% - ${EDGE_FADE}), ${edges.end ? "transparent" : "black"})`
      : undefined

  return (
    <div className="overflow-hidden rounded-md shadow-ring">
      <div ref={ref} className="scrollbar-thin overflow-x-auto" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        {children}
      </div>
    </div>
  )
}

const HEADING_CLASS = [
  "text-heading font-medium",
  "text-title font-medium",
  "text-prose font-medium",
  "text-label font-medium",
  "text-label font-medium text-ink-64",
  "text-ui font-medium text-ink-64",
]

function renderBlocks(blocks: Block[], caret: boolean, key = "b"): React.ReactNode[] {
  return blocks.map((block, index) => {
    const k = `${key}-${index}`
    const tail = caret && index === blocks.length - 1 ? <StreamingCaret /> : null
    switch (block.type) {
      case "heading": {
        const Tag = `h${block.level}` as "h1"
        return (
          <Tag key={k} className={cn("mt-2 text-foreground first:mt-0", HEADING_CLASS[block.level - 1])}>
            {renderInline(block.text, k)}
            {tail}
          </Tag>
        )
      }
      case "paragraph":
        return (
          <p key={k} className="whitespace-pre-line">
            {renderInline(block.text, k)}
            {tail}
          </p>
        )
      case "code":
        return <CodeBlock key={k} code={block.code} language={block.language} data-open={block.open || undefined} />
      case "quote":
        return (
          <blockquote key={k} className="flex flex-col gap-3 pl-3 text-muted-foreground">
            {renderBlocks(block.blocks, !!tail, k)}
          </blockquote>
        )
      case "list": {
        const Tag = block.ordered ? "ol" : "ul"
        return (
          <Tag
            key={k}
            start={block.ordered && block.start !== 1 ? block.start : undefined}
            className={cn(
              "flex flex-col gap-1 marker:text-ink-52",
              block.ordered ? "list-decimal pl-6 marker:font-mono marker:text-ui" : "list-disc pl-5"
            )}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="pl-1 [&>*+*]:mt-1">
                {renderBlocks(item, !!tail && itemIndex === block.items.length - 1, `${k}-${itemIndex}`)}
              </li>
            ))}
          </Tag>
        )
      }
      case "table": {
        const numeric = block.head.map((_, c) => {
          const cells = block.rows.map((row) => row[c]?.trim() ?? "").filter(Boolean)
          return cells.length > 0 && cells.every((cell) => NUMERIC.test(cell))
        })
        const cellClass = (c: number) =>
          cn(
            "px-2.5 py-2 align-top first:pl-3 last:pr-3",
            (block.align[c] ?? (numeric[c] ? "right" : "left")) === "right"
              ? "text-right"
              : block.align[c] === "center"
                ? "text-center"
                : "text-left"
          )
        return (
          <TableScroll key={k}>
            <table className="w-full border-collapse text-ui">
              <thead className="bg-wash">
                <tr>
                  {block.head.map((cell, c) => (
                    <th key={c} scope="col" className={cn(cellClass(c), "font-medium")}>
                      {renderInline(cell, `${k}-h${c}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="shadow-[inset_0_1px_0_var(--border)]">
                    {block.head.map((_, c) => (
                      <td key={c} className={cn(cellClass(c), "font-normal", numeric[c] && "whitespace-nowrap tabular-nums")}>
                        {renderInline(row[c] ?? "", `${k}-${r}-${c}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )
      }
      case "rule":
        return <hr key={k} className="h-px border-0 bg-rule" />
    }
  })
}

type MarkdownTextProps = React.ComponentProps<"div"> & {
  text: string
  streaming?: boolean
}

function MarkdownText({ text, streaming = false, className, ...props }: MarkdownTextProps) {
  const blocks = React.useMemo(() => parseBlocks(text), [text])
  const last = blocks[blocks.length - 1]
  const inlineCaret = streaming && !!last && last.type !== "code" && last.type !== "table" && last.type !== "rule"
  return (
    <div
      data-slot="markdown-text"
      data-streaming={streaming || undefined}
      aria-live="polite"
      aria-busy={streaming}
      className={cn("flex min-w-0 flex-col gap-3 text-prose font-normal text-foreground wrap-break-word", className)}
      {...props}
    >
      {renderBlocks(blocks, inlineCaret)}
      {streaming && !inlineCaret && <StreamingCaret className="ml-0" />}
    </div>
  )
}

export { MarkdownText, parseBlocks }
export type { MarkdownTextProps, Block as MarkdownBlock }
