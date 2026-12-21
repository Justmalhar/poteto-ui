"use client"

import * as React from "react"
import type { ComposerAttachment } from "@/components/ai/attachments"
import type { Source } from "@/components/ai/sources"
import { advanceWords } from "@/components/templates/stream-words"

type Segment = { kind: "md"; text: string } | { kind: "cite"; text: string; source: Source }

type Script = {
  keywords: RegExp
  title: string
  intro: Segment
  /** Alternate wordings; each regenerate streams the next one. */
  takes: { body: string; outro: string }[]
  artifact: { filename: string; language: string; code: string }
  tool: { name: string; args: Record<string, unknown>; result: unknown }
}

type UserTurn = { id: string; role: "user"; text: string; files: ComposerAttachment[] }
type Version = {
  model: string
  full: string
  segments: { segment: Segment; start: number; end: number }[]
  shown: number
  status: "streaming" | "done" | "stopped"
}
/** One reply with every regenerated version of it; `active` is the one on screen. */
type AssistantTurn = { id: string; role: "assistant"; script: Script; versions: Version[]; active: number }
type ChatTurn = UserTurn | AssistantTurn

const SCRIPTS: Script[] = [
  {
    keywords: /debounce|react|hook|component|render/i,
    title: "Debounce hook in React",
    intro: {
      kind: "cite",
      text: "A debounce hook keeps a value frozen until it stops changing for a set delay, and React recommends doing that kind of synchronization inside an effect with a cleanup.",
      source: {
        url: "https://react.dev/learn/synchronizing-with-effects",
        title: "Synchronizing with Effects",
        description: "Effects let you run some code after rendering so that you can synchronize your component with a system outside of React.",
      },
    },
    takes: [
      {
        body: "Here is a small, typed version you can drop into any component:",
        outro:
          "Use it on the **search term**, not on the fetch itself, so every keystroke still updates the input instantly while the request waits for a pause. A delay of `300` ms feels responsive for search boxes.",
      },
      {
        body: "The whole hook is one state value and one effect:",
        outro:
          "Each new value clears the previous timer, so only the last keystroke survives. Pass the **debounced** value to your query key and leave the input bound to the raw one, and typing never feels laggy.",
      },
    ],
    artifact: {
      filename: "use-debounced-value.ts",
      language: "tsx",
      code: `import { useEffect, useState } from "react"

export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}`,
    },
    tool: {
      name: "Search docs",
      args: { query: "react effect cleanup timer", site: "react.dev" },
      result: [{ title: "Synchronizing with Effects", url: "react.dev/learn/synchronizing-with-effects", score: 0.94 }],
    },
  },
  {
    keywords: /sql|postgres|query|index|database|slow/i,
    title: "Slow Postgres query",
    intro: {
      kind: "cite",
      text: "When a filter plus an order by runs slowly, the planner is usually scanning the whole table and sorting afterwards; a multicolumn index that matches both lets Postgres read rows already in order.",
      source: {
        url: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
        title: "Multicolumn Indexes",
        description: "An index can be defined on more than one column of a table. Order matters for which queries it can serve.",
      },
    },
    takes: [
      {
        body: "Check the plan first, then add an index that mirrors the query:",
        outro:
          "Run `EXPLAIN ANALYZE` again afterwards. You want to see an **Index Scan** instead of a Seq Scan followed by a Sort, and the execution time should drop from seconds to a few milliseconds.",
      },
      {
        body: "Confirm the scan in the plan, then build the index without locking writes:",
        outro:
          "`CONCURRENTLY` keeps the table writable while the index builds. Put the **equality column first** and the sort column second, so one index serves both the filter and the order.",
      },
    ],
    artifact: {
      filename: "orders-index.sql",
      language: "sql",
      code: `EXPLAIN ANALYZE
SELECT id, total, created_at
FROM orders
WHERE customer_id = 4821
ORDER BY created_at DESC
LIMIT 20;

CREATE INDEX CONCURRENTLY orders_customer_created_idx
  ON orders (customer_id, created_at DESC);`,
    },
    tool: {
      name: "Run query",
      args: { database: "analytics", statement: "EXPLAIN ANALYZE SELECT ... FROM orders" },
      result: { plan: "Index Scan using orders_customer_created_idx", rows: 20, ms: 1.8 },
    },
  },
  {
    keywords: /python|csv|pandas|data|clean/i,
    title: "Clean a CSV with pandas",
    intro: {
      kind: "cite",
      text: "pandas can parse dates, normalize headers and drop duplicates in a handful of chained calls, which keeps a cleanup script readable from top to bottom.",
      source: {
        url: "https://pandas.pydata.org/docs/user_guide/io.html",
        title: "IO tools (text, CSV, HDF5)",
        description: "The pandas I/O API is a set of top level reader functions accessed like pandas.read_csv().",
      },
    },
    takes: [
      {
        body: "This version reads the file, tidies it and writes a clean copy:",
        outro:
          "If the file is larger than memory, pass `chunksize=100_000` to `read_csv` and write each cleaned chunk with **mode=\"a\"** instead of loading it all at once.",
      },
      {
        body: "Five lines cover headers, duplicates, empty totals and rounding:",
        outro:
          "Keep the original file untouched and write to a **new name**, so you can diff the two and see exactly which rows were dropped.",
      },
    ],
    artifact: {
      filename: "clean_orders.py",
      language: "python",
      code: `import pandas as pd

df = pd.read_csv("orders.csv", parse_dates=["created_at"])
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
df = df.drop_duplicates(subset="order_id").dropna(subset=["total"])
df["total"] = df["total"].round(2)
df.to_csv("orders_clean.csv", index=False)`,
    },
    tool: {
      name: "Read file",
      args: { path: "orders.csv", rows: 5 },
      result: { columns: ["Order ID", "Created At", "Total"], rows: 18342, duplicates: 211 },
    },
  },
  {
    keywords: /.*/,
    title: "How token streaming works",
    intro: {
      kind: "cite",
      text: "Chat interfaces stream a reply by reading the response body as it arrives instead of waiting for the whole thing, using the Streams API that every modern browser ships.",
      source: {
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API",
        title: "Streams API",
        description: "The Streams API allows JavaScript to programmatically access streams of data received over the network and process them as desired.",
      },
    },
    takes: [
      {
        body: "The client side of that loop is short:",
        outro:
          "This demo runs a **scripted responder** locally, so nothing leaves your browser. Swap it for a real endpoint and the same loop feeds `MarkdownText` token by token.",
      },
      {
        body: "Read the body as text chunks and render as they land:",
        outro:
          "Each chunk appends to the same string, so the UI simply re-renders a longer reply. Call `reader.cancel()` when the user presses **Stop** and the server sees the connection close.",
      },
    ],
    artifact: {
      filename: "read-stream.ts",
      language: "ts",
      code: `const response = await fetch("/api/chat", { method: "POST", body })
const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()

let text = ""
while (true) {
  const { value, done } = await reader.read()
  if (done) break
  text += value
  render(text)
}`,
    },
    tool: {
      name: "Fetch page",
      args: { url: "developer.mozilla.org/en-US/docs/Web/API/Streams_API" },
      result: { status: 200, title: "Streams API", words: 1840 },
    },
  },
]

const SUGGESTIONS = [
  "Write a debounce hook in React",
  "Why is my Postgres query slow?",
  "Clean a CSV with pandas",
  "How does token streaming work?",
]

/** Matches the prompt first and attached file names second, so "clean this CSV" beats a file called query-plan.png. */
function pickScript(prompt: string, fileNames: string[] = []) {
  const topical = SCRIPTS.slice(0, -1)
  const match = (text: string) => topical.find((script) => script.keywords.test(text))
  return match(prompt) ?? match(fileNames.join(" ")) ?? SCRIPTS[SCRIPTS.length - 1]
}

function layout(script: Script, take: number) {
  const { body, outro } = script.takes[take % script.takes.length]
  const parts: Segment[] = [
    script.intro,
    { kind: "md", text: `${body}\n\n\`\`\`${script.artifact.language}\n${script.artifact.code}\n\`\`\`\n\n${outro}` },
  ]
  let cursor = 0
  const segments = parts.map((segment) => {
    const start = cursor
    cursor += segment.text.length + 2
    return { segment, start, end: start + segment.text.length }
  })
  return { full: parts.map((part) => part.text).join("\n\n"), segments }
}

let seq = 0
const nextId = (prefix: string) => `${prefix}${++seq}`

function version(script: Script, take: number, model: string, status: Version["status"]): Version {
  const { full, segments } = layout(script, take)
  return { model, full, segments, shown: status === "done" ? full.length : 0, status }
}

function assistantTurn(script: Script, model: string, status: Version["status"]): AssistantTurn {
  return { id: nextId("a"), role: "assistant", script, versions: [version(script, 0, model, status)], active: 0 }
}

const current = (turn: AssistantTurn) => turn.versions[turn.active]

const scriptFor = (turn?: UserTurn) => pickScript(turn?.text ?? "", turn?.files.map((file) => file.name))

function mapAssistant(turns: ChatTurn[], fn: (turn: AssistantTurn) => AssistantTurn) {
  return turns.map((turn) => (turn.role === "assistant" ? fn(turn) : turn))
}

function mapVersions(turn: AssistantTurn, fn: (version: Version, index: number) => Version): AssistantTurn {
  return { ...turn, versions: turn.versions.map(fn) }
}

const THINK_MS = 1100
const TICK_MS = 45

function useScriptedChat({ model }: { model: string }) {
  const [turns, setTurns] = React.useState<ChatTurn[]>([])
  const [thinking, setThinking] = React.useState(false)
  const pending = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const streaming = turns.some((turn) => turn.role === "assistant" && turn.versions.some((v) => v.status === "streaming"))
  const busy = thinking || streaming

  React.useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      setTurns((prev) =>
        mapAssistant(prev, (turn) =>
          mapVersions(turn, (v) => {
            if (v.status !== "streaming") return v
            const shown = advanceWords(v.full, v.shown, 3)
            return shown >= v.full.length ? { ...v, shown, status: "done" } : { ...v, shown }
          })
        )
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [streaming])

  React.useEffect(() => () => clearTimeout(pending.current), [])

  const lastUser = turns.findLast((turn): turn is UserTurn => turn.role === "user")

  const send = (text: string, files: ComposerAttachment[] = [], editId?: string) => {
    const prompt = text.trim()
    if (!prompt || busy) return
    const edited = lastUser?.id === editId ? lastUser : undefined
    const user: UserTurn = edited
      ? { ...edited, text: prompt, files: [...edited.files, ...files] }
      : { id: nextId("u"), role: "user", text: prompt, files }
    setTurns((prev) => {
      const index = edited ? prev.findIndex((turn) => turn.id === edited.id) : -1
      return [...(index < 0 ? prev : prev.slice(0, index)), user]
    })
    setThinking(true)
    clearTimeout(pending.current)
    pending.current = setTimeout(() => {
      setThinking(false)
      setTurns((prev) => [...prev, assistantTurn(scriptFor(user), model, "streaming")])
    }, THINK_MS)
  }

  const stop = () => {
    if (thinking) {
      clearTimeout(pending.current)
      setThinking(false)
      setTurns((prev) => [...prev, assistantTurn(scriptFor(lastUser), model, "stopped")])
      return
    }
    setTurns((prev) => mapAssistant(prev, (turn) => mapVersions(turn, (v) => (v.status === "streaming" ? { ...v, status: "stopped" } : v))))
  }

  const resume = (id: string) =>
    !busy &&
    setTurns((prev) =>
      mapAssistant(prev, (turn) =>
        turn.id === id ? mapVersions(turn, (v, i) => (i === turn.active && v.status === "stopped" ? { ...v, status: "streaming" } : v)) : turn
      )
    )

  /** Streams a new version of the reply and keeps the old ones a step away in the branch switcher. */
  const regenerate = (id: string) =>
    !busy &&
    setTurns((prev) =>
      mapAssistant(prev, (turn) =>
        turn.id === id
          ? { ...turn, versions: [...turn.versions, version(turn.script, turn.versions.length, model, "streaming")], active: turn.versions.length }
          : turn
      )
    )

  const selectVersion = (id: string, index: number) =>
    setTurns((prev) => mapAssistant(prev, (turn) => (turn.id === id ? { ...turn, active: index } : turn)))

  const load = (prompt: string) => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns([{ id: nextId("u"), role: "user", text: prompt, files: [] }, assistantTurn(pickScript(prompt), model, "done")])
  }

  /** Clears the thread and returns what was there, so the caller can offer Undo. */
  const reset = () => {
    clearTimeout(pending.current)
    setThinking(false)
    const stopped = mapAssistant(turns, (turn) => mapVersions(turn, (v) => (v.status === "streaming" ? { ...v, status: "stopped" } : v)))
    // Mid think delay the last user turn has no reply yet; give it a stopped one, as stop() does, so Undo restores a resumable thread.
    const previous = thinking ? [...stopped, assistantTurn(scriptFor(lastUser), model, "stopped")] : stopped
    setTurns([])
    return previous
  }

  const restore = (previous: ChatTurn[]) => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns(previous)
  }

  const chars = turns.reduce((sum, turn) => sum + (turn.role === "user" ? turn.text.length : current(turn).shown), 0)

  return {
    turns,
    lastUser,
    thinking,
    busy,
    // ponytail: rough token estimate scaled so the ring visibly moves in a short demo; use the API's usage field in a real app
    usedK: Math.round((2.4 + chars / 40) * 10) / 10,
    send,
    stop,
    resume,
    regenerate,
    selectVersion,
    load,
    reset,
    restore,
  }
}

export { useScriptedChat, pickScript, current, SUGGESTIONS }
export type { ChatTurn, UserTurn, AssistantTurn, Version, Script, Segment }
