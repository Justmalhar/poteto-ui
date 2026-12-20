"use client"

import * as React from "react"
import type { Source } from "@/components/ai/sources"

type Segment = { kind: "md"; text: string } | { kind: "cite"; text: string; source: Source }

type Script = {
  keywords: RegExp
  title: string
  intro: Segment
  body: string
  outro: string
  artifact: { filename: string; language: string; code: string }
  tool: { name: string; args: Record<string, unknown>; result: unknown }
}

type UserTurn = { id: string; role: "user"; text: string }
type AssistantTurn = {
  id: string
  role: "assistant"
  model: string
  script: Script
  full: string
  segments: { segment: Segment; start: number; end: number }[]
  shown: number
  status: "streaming" | "done" | "stopped"
}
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
    body: "Here is a small, typed version you can drop into any component:",
    outro:
      "Use it on the **search term**, not on the fetch itself, so every keystroke still updates the input instantly while the request waits for a pause. A delay of `300` ms feels responsive for search boxes.",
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
    body: "Check the plan first, then add an index that mirrors the query:",
    outro:
      "Run `EXPLAIN ANALYZE` again afterwards. You want to see an **Index Scan** instead of a Seq Scan followed by a Sort, and the execution time should drop from seconds to a few milliseconds.",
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
    body: "This version reads the file, tidies it and writes a clean copy:",
    outro:
      "If the file is larger than memory, pass `chunksize=100_000` to `read_csv` and write each cleaned chunk with **mode=\"a\"** instead of loading it all at once.",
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
    body: "The client side of that loop is short:",
    outro:
      "This demo runs a **scripted responder** locally, so nothing leaves your browser. Swap it for a real endpoint and the same loop feeds `MarkdownText` token by token.",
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

function pickScript(prompt: string) {
  return SCRIPTS.find((script) => script.keywords.test(prompt)) ?? SCRIPTS[SCRIPTS.length - 1]
}

function layout(script: Script) {
  const parts: Segment[] = [
    script.intro,
    { kind: "md", text: `${script.body}\n\n\`\`\`${script.artifact.language}\n${script.artifact.code}\n\`\`\`\n\n${script.outro}` },
  ]
  let cursor = 0
  const segments = parts.map((segment) => {
    const start = cursor
    cursor += segment.text.length + 2
    return { segment, start, end: start + segment.text.length }
  })
  return { full: parts.map((part) => part.text).join("\n\n"), segments }
}

function advance(full: string, from: number, words: number) {
  const match = full.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : full.length
}

let seq = 0
const nextId = (prefix: string) => `${prefix}${++seq}`

function assistantTurn(script: Script, model: string, done: boolean): AssistantTurn {
  const { full, segments } = layout(script)
  return {
    id: nextId("a"),
    role: "assistant",
    model,
    script,
    full,
    segments,
    shown: done ? full.length : 0,
    status: done ? "done" : "streaming",
  }
}

const THINK_MS = 1100
const TICK_MS = 45

function useScriptedChat({ model }: { model: string }) {
  const [turns, setTurns] = React.useState<ChatTurn[]>([])
  const [thinking, setThinking] = React.useState(false)
  const pending = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const activeId = turns.find((turn) => turn.role === "assistant" && turn.status === "streaming")?.id

  React.useEffect(() => {
    if (!activeId) return
    const timer = setInterval(() => {
      setTurns((prev) =>
        prev.map((turn) => {
          if (turn.id !== activeId || turn.role !== "assistant") return turn
          const shown = advance(turn.full, turn.shown, 3)
          return shown >= turn.full.length ? { ...turn, shown, status: "done" } : { ...turn, shown }
        })
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [activeId])

  React.useEffect(() => () => clearTimeout(pending.current), [])

  const respond = (prompt: string) => {
    setThinking(true)
    clearTimeout(pending.current)
    pending.current = setTimeout(() => {
      setThinking(false)
      setTurns((prev) => [...prev, assistantTurn(pickScript(prompt), model, false)])
    }, THINK_MS)
  }

  const send = (text: string) => {
    const prompt = text.trim()
    if (!prompt || thinking || activeId) return
    setTurns((prev) => [...prev, { id: nextId("u"), role: "user", text: prompt }])
    respond(prompt)
  }

  const stop = () => {
    if (thinking) {
      clearTimeout(pending.current)
      setThinking(false)
      const prompt = [...turns].reverse().find((turn) => turn.role === "user")
      const script = pickScript(prompt?.role === "user" ? prompt.text : "")
      setTurns((prev) => [...prev, { ...assistantTurn(script, model, false), status: "stopped" }])
      return
    }
    setTurns((prev) => prev.map((turn) => (turn.id === activeId && turn.role === "assistant" ? { ...turn, status: "stopped" } : turn)))
  }

  const resume = (id: string) =>
    setTurns((prev) => prev.map((turn) => (turn.id === id && turn.role === "assistant" ? { ...turn, status: "streaming" } : turn)))

  const regenerate = (id: string) =>
    !thinking &&
    !activeId &&
    setTurns((prev) =>
      prev.map((turn) => (turn.id === id && turn.role === "assistant" ? { ...turn, model, shown: 0, status: "streaming" } : turn))
    )

  const load = (prompt: string) => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns([{ id: nextId("u"), role: "user", text: prompt }, assistantTurn(pickScript(prompt), model, true)])
  }

  const reset = () => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns([])
  }

  const chars = turns.reduce((sum, turn) => sum + (turn.role === "user" ? turn.text.length : turn.shown), 0)

  return {
    turns,
    thinking,
    busy: thinking || !!activeId,
    // ponytail: rough token estimate scaled so the ring visibly moves in a short demo; use the API's usage field in a real app
    usedK: Math.round((2.4 + chars / 40) * 10) / 10,
    send,
    stop,
    resume,
    regenerate,
    load,
    reset,
  }
}

export { useScriptedChat, pickScript, SUGGESTIONS }
export type { ChatTurn, AssistantTurn, Script, Segment }
