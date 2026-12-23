import type { ChartAnswerData } from "@/components/generative/chart-answer"
import type { TableAnswerData } from "@/components/generative/table-answer"

export type AskAnswer = { kind: "chart"; data: ChartAnswerData } | { kind: "table"; data: TableAnswerData }

/** What ran, so a reader can judge the answer. Dates and sizes are text your server already formatted. */
export type AskQuery = {
  sql: string
  /** The table or model it reads, such as billing.invoices. */
  source: string
  /** The time range in words, such as "Jan 1 to Jun 30, 2026". */
  range: string
  /** How much it read, such as "18,204 rows read". */
  read?: string
  /** Rows that came back. */
  rows?: number
  /** Rows that matched, when only the first `rows` are shown. */
  matched?: number
}

/** A choice the model made for the person, such as what counts as revenue. Changing it asks for a new answer. */
export type AskAssumption = {
  id: string
  /** What is being decided, such as "Revenue". */
  label: string
  value: string
  options: { value: string; label: string }[]
}

/**
 * writing: the model is still writing the query. review: the query is ready and waits for a yes, because it is slow or costs money.
 * empty, denied, failed and stopped have no new rows, so each says why in `note` and offers `fixes`.
 */
export type AskStatus = "writing" | "review" | "running" | "ready" | "empty" | "denied" | "failed" | "stopped"

export type AskFix = { id: string; label: string }

export type AskTurn = {
  id: string
  question: string
  status: AskStatus
  query?: AskQuery
  assumptions?: AskAssumption[]
  answer?: AskAnswer
  /** Replaces the stock title of a status, such as "Not in this data". */
  heading?: string
  /** Why it waits, or what went wrong. */
  note?: string
  /** Ways forward, the best one first. */
  fixes?: AskFix[]
  followUps?: string[]
  /** saving until the server has stored the tile. */
  pin?: "saving" | "pinned"
}

/** An answer that keeps its question, its query and its place. */
export type AskTile = {
  id: string
  question: string
  answer: AskAnswer
  query: AskQuery
  assumptions?: AskAssumption[]
  /** When the numbers were read, such as "Refreshed 09:12". */
  updated: string
  /** stale and failed keep the last good numbers on screen. */
  status?: "fresh" | "refreshing" | "stale" | "failed"
  /** Why the last refresh failed. */
  reason?: string
  wide?: boolean
}

/** Moves one tile next to another and returns a new list. */
export function moveTile(tiles: AskTile[], id: string, to: number) {
  const from = tiles.findIndex((tile) => tile.id === id)
  if (from < 0) return tiles
  const next = [...tiles]
  const [tile] = next.splice(from, 1)
  next.splice(Math.max(0, Math.min(to, next.length)), 0, tile)
  return next
}
