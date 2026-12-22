"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import type { WallSession } from "@/components/dashboard/session-wall"

const START = 10_000

function Page({ name, tint, children }: { name: string; tint: string; children: React.ReactNode }) {
  return (
    <span className="flex h-[450px] w-[800px] flex-col bg-card text-foreground">
      <span className={cn("flex h-16 items-center gap-3 px-10 text-heading font-medium", tint)}>{name}</span>
      <span className="flex flex-1 flex-col gap-4 px-10 py-8">{children}</span>
    </span>
  )
}

const Line = ({ label, value, mark }: { label: string; value: string; mark?: boolean }) => (
  <span className={cn("flex h-16 items-center justify-between rounded-md px-6 text-heading", mark ? "bg-[color-mix(in_srgb,var(--pt-signal)_12%,var(--card))]" : "bg-wash")}>
    <span className="text-ink-3">{label}</span>
    <span className="font-medium tabular-nums">{value}</span>
  </span>
)

const INVOICE = (
  <Page name="Ledgerly" tint="bg-signal text-primary-foreground">
    <Line label="Supplier" value="Harlow Paper" />
    <Line label="Invoice HP-2207" value="$4,180.00" mark />
    <Line label="Purchase order" value="$3,980.00" mark />
    <span className="text-heading text-ink-3">The invoice is $200.00 over the order.</span>
  </Page>
)

const TRAINS = (
  <Page name="Halden Rail" tint="bg-chart-5/25">
    <span className="text-[34px]/[40px] font-medium tracking-tight">Porto to Lisbon</span>
    <Line label="07:10 to 10:04" value="€31.00" />
    <Line label="08:40 to 11:32" value="€24.50" mark />
    <Line label="10:10 to 13:01" value="€28.00" />
  </Page>
)

const CHART = (
  <Page name="Signups, last 12 weeks" tint="bg-wash">
    <span className="flex flex-1 items-end gap-3">
      {[38, 44, 41, 52, 58, 55, 63, 60, 72, 78, 74, 90].map((height, i) => (
        <span key={i} className={cn("flex-1 rounded-t-xs", i === 11 ? "bg-chart-1" : "bg-chart-1/45")} style={{ height: `${height}%` }} />
      ))}
    </span>
  </Page>
)

export const SIX: WallSession[] = [
  { id: "s1", agent: "Moss", task: "Fix the flaky checkout test", status: "running", activity: "Running the test 20 times", startedAt: START - 252, cost: 0.31, lines: ["$ bun test checkout --repeat 20", "pass  adds tax before the total", "pass  keeps the basket on reload", "pass  shows the saved address", "run   pays with a saved card", "12 of 20 done"] },
  { id: "s2", agent: "Nova", task: "Match March invoices", status: "needs-you", activity: "Pay $200.00 more than the order says?", startedAt: START - 1090, cost: 0.84, view: INVOICE },
  { id: "s3", agent: "Wren", task: "Book the 08:40 to Lisbon", status: "running", activity: "Choosing a window seat", startedAt: START - 96, cost: 0.12, view: TRAINS },
  { id: "s4", agent: "Atlas", task: "Weekly signup report", status: "running", activity: "Writing the summary", startedAt: START - 410, cost: 0.27, view: CHART },
  { id: "s5", agent: "Moss", task: "Rename the billing table", status: "needs-you", activity: "Run the migration on production?", startedAt: START - 2_310, cost: 1.06, lines: ["$ migrate plan --env production", "rename  invoices to billing_invoices", "rows    1,204,551", "lock    about 3 seconds", "Ready. Nothing has run yet."] },
  { id: "s6", agent: "Juno", task: "Sort the support inbox", status: "running", activity: "Reading ticket 88 of 140", startedAt: START - 640, seenAt: START - 130, cost: 0.4, lines: ["ticket 85  billing", "ticket 86  bug, export", "ticket 87  account", "ticket 88  reading"] },
]

const AGENTS = ["Atlas", "Juno", "Moss", "Nova", "Wren"]
const TASKS = ["Refund order", "Review PR", "Check invoice", "Answer ticket", "Update listing", "Test release", "Reply to case", "Scan contract"]
const WORK = ["Reading the history", "Searching the docs", "Comparing two records", "Writing a draft", "Running the checks", "Waiting for a tool", "Filling in a form", "Checking the result"]
// One question per task, in the same order.
const ASKS = ["Refund more than $200.00?", "Merge into main?", "Pay the higher amount?", "Send this answer?", "Publish the new price?", "Ship to everyone?", "Offer a replacement?", "Share it with legal?"]
const askFor = (i: number) => ASKS[(i * 5) % 8]

/** A fleet made from its index alone, so every load draws the same one. */
function buildFleet(size: number): WallSession[] {
  return Array.from({ length: size }, (_, i) => {
    const status = i % 23 === 7 ? "needs-you" : i % 31 === 11 ? "failed" : i % 9 === 5 ? "done" : i % 13 === 3 ? "idle" : "running"
    return {
      id: `run-${i}`,
      agent: AGENTS[(i * 3) % 5],
      task: `${TASKS[(i * 5) % 8]} ${4100 + i * 7}`,
      status,
      activity: { "needs-you": askFor(i), failed: "The tool answered with an error", done: "Finished and logged", idle: "Waiting for new work", running: WORK[(i * 3) % 8] }[status],
      startedAt: START - 40 - ((i * 137) % 3_400),
      cost: 0.04 + ((i * 13) % 90) / 100,
      lines: ["Task received", `${4100 + i * 7} opened`, WORK[(i * 3 + 7) % 8], WORK[(i * 3) % 8]],
    }
  })
}

/** Stands in for your event stream. One interval moves the clock and a few sessions, and now and then one needs a person. */
export function useFleet(first: WallSession[] | number, { changes = 2, askEvery = 5 } = {}) {
  const [fleet, setFleet] = React.useState(() => ({ now: START, sessions: typeof first === "number" ? buildFleet(first) : first }))
  React.useEffect(() => {
    const id = setInterval(
      () =>
        setFleet(({ now, sessions }) => {
          const tick = now - START + 1
          const moving = new Set(Array.from({ length: changes }, (_, k) => (tick * 7 + k * 11) % sessions.length))
          const asks = tick % askEvery === 0 && sessions.filter((s) => s.status === "needs-you").length < sessions.length / 4 ? (tick * 3) % sessions.length : -1
          return {
            now: now + 1,
            sessions: sessions.map((s, i): WallSession => {
              if (s.status !== "running" || s.seenAt) return s
              if (i === asks) return { ...s, status: "needs-you", activity: askFor(i) }
              if (!moving.has(i)) return s
              const activity = WORK[(tick + i) % 8]
              return { ...s, activity, lines: s.lines && [...s.lines.slice(-6), activity] }
            }),
          }
        }),
      1000
    )
    return () => clearInterval(id)
  }, [changes, askEvery])

  const respond = (id: string, answer: "approve" | "decline") =>
    setFleet((fleet) => ({
      ...fleet,
      sessions: fleet.sessions.map((s): WallSession => (s.id !== id ? s : answer === "approve" ? { ...s, status: "running", activity: "Approved, carrying on" } : { ...s, status: "done", activity: "Declined, nothing was changed" })),
    }))
  return { ...fleet, respond }
}
