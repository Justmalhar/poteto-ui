import type * as React from "react"

type SessionStepKind = "message" | "model" | "tool" | "screen" | "approval"
type SessionStepStatus = "running" | "done" | "failed"

type SessionStep = {
  id: string
  kind: SessionStepKind
  label: string
  /** Seconds from the start of the session. */
  start: number
  /** Seconds. For an approval, how long the person took. */
  duration: number
  status?: SessionStepStatus
  /** What was said, thought or asked. */
  text?: string
  /** Who spoke, or who was asked, such as "Priya Shah". */
  person?: string
  input?: string
  output?: string
  error?: string
  /** A screenshot URL, or a node drawn at the size given by `screen`. It stays up until the next one. */
  view?: string | React.ReactNode
  /** Where the agent pressed, in screenshot pixels. */
  at?: { x: number; y: number }
  tokens?: number
  /** US dollars. */
  cost?: number
  /** The label, content and screen are never drawn, even when they are sent. */
  private?: boolean
}

/** A stretch of the session. Waits are folded: they take a small fixed share of the timeline. */
type SessionPiece = { from: number; to: number; x: number; size: number; wait: boolean }
type SessionAxis = { pieces: SessionPiece[]; size: number; end: number; waited: number }

const FOLDED = 0.05
/** Wall clock seconds that a skipped wait takes to play. */
const SKIP_SECONDS = 0.9

const stepEnd = (step: SessionStep) => step.start + step.duration

/** Splits the session into work and waits. A wait is an approval, or time that no step covers, longer than `foldAfter`. */
function buildAxis(steps: SessionStep[], end: number, foldAfter: number): SessionAxis {
  const spans: { from: number; to: number; wait: boolean }[] = []
  const add = (from: number, to: number, wait: boolean) => {
    const last = spans.at(-1)
    if (to <= from) return
    if (last && last.wait === wait) last.to = to
    else spans.push({ from, to, wait })
  }
  let at = 0
  for (const step of steps.filter((s) => s.kind !== "approval").toSorted((a, b) => a.start - b.start)) {
    if (step.start > at) add(at, step.start, step.start - at > foldAfter)
    add(Math.max(at, step.start), stepEnd(step), false)
    at = Math.max(at, stepEnd(step))
  }
  if (end > at) add(at, end, end - at > foldAfter)

  const waited = spans.reduce((sum, s) => sum + (s.wait ? s.to - s.from : 0), 0)
  const folded = Math.max((end - waited) * FOLDED, 0.5)
  let x = 0
  const pieces = spans.map((span) => {
    const size = span.wait ? folded : span.to - span.from
    x += size
    return { ...span, x: x - size, size }
  })
  return { pieces, size: x || 1, end, waited }
}

/** Session seconds to a place on the timeline, 0 to 1. */
function toShare(axis: SessionAxis, time: number) {
  const piece = axis.pieces.findLast((p) => time >= p.from)
  if (!piece) return 0
  return Math.min(1, (piece.x + (Math.min(1, (time - piece.from) / (piece.to - piece.from)) * piece.size)) / axis.size)
}

/** The inverse of `toShare`. */
function toTime(axis: SessionAxis, share: number) {
  const x = share * axis.size
  const piece = axis.pieces.findLast((p) => x >= p.x)
  if (!piece) return 0
  return Math.min(axis.end, piece.from + ((x - piece.x) / piece.size) * (piece.to - piece.from))
}

/** Where the session clock stands after `elapsed` wall clock seconds of playback from `from`. */
function advance(axis: SessionAxis, from: number, elapsed: number, speed: number, skip: boolean) {
  let time = from
  let left = Math.max(0, elapsed)
  for (const piece of axis.pieces) {
    if (time >= piece.to) continue
    const rate = piece.wait && skip ? Math.max(speed, (piece.to - piece.from) / SKIP_SECONDS) : speed
    const needed = (piece.to - time) / rate
    if (left < needed) return time + left * rate
    left -= needed
    time = piece.to
  }
  return axis.end
}

/** Wall clock seconds from start to end at normal speed. */
const playLength = (axis: SessionAxis, skip: boolean) => (skip ? axis.end - axis.waited : axis.end)

/** The step at a moment: the one that started last. */
const stepAt = (steps: SessionStep[], time: number) => steps.findLast((s) => s.start <= time) ?? steps[0]

type SessionMark = { type: "error" | "approval" | "cost"; step: SessionStep; more: number }
const RANK = { error: 0, approval: 1, cost: 2 }

/** A cost jump is a step that costs at least three times the middle step and a tenth of the session. */
function costJumps(steps: SessionStep[]) {
  const costs = steps.flatMap((s) => (s.cost ? [s.cost] : [])).toSorted((a, b) => a - b)
  if (costs.length < 3) return new Set<string>()
  const middle = costs[Math.floor(costs.length / 2)]
  const total = costs.reduce((a, b) => a + b, 0)
  return new Set(steps.filter((s) => s.cost && s.cost >= middle * 3 && s.cost >= total / 10).map((s) => s.id))
}

/** Marks that would sit on top of each other become one, which shows the most urgent of them. */
function findMarks(steps: SessionStep[], axis: SessionAxis): SessionMark[] {
  const jumps = costJumps(steps)
  const marks: SessionMark[] = []
  for (const step of steps) {
    const type = step.status === "failed" ? "error" : step.kind === "approval" ? "approval" : jumps.has(step.id) ? "cost" : null
    if (!type) continue
    const last = marks.at(-1)
    if (!last || toShare(axis, step.start) - toShare(axis, last.step.start) >= 0.07) marks.push({ type, step, more: 0 })
    else marks[marks.length - 1] = RANK[type] < RANK[last.type] ? { type, step, more: last.more + 1 } : { ...last, more: last.more + 1 }
  }
  return marks
}

function formatClock(seconds: number) {
  const whole = Math.floor(seconds + 0.001)
  const pad = (n: number) => String(n).padStart(2, "0")
  const h = Math.floor(whole / 3600)
  const m = Math.floor(whole / 60) % 60
  return h ? `${h}:${pad(m)}:${pad(whole % 60)}` : `${m}:${pad(whole % 60)}`
}

/** A length in words, such as "6m 12s". */
function formatSpan(seconds: number) {
  const whole = Math.round(seconds)
  const h = Math.floor(whole / 3600)
  const m = Math.floor(whole / 60) % 60
  if (h) return m ? `${h}h ${m}m` : `${h}h`
  if (m) return whole % 60 ? `${m}m ${whole % 60}s` : `${m}m`
  return `${whole}s`
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 })
const count = new Intl.NumberFormat("en-US")
const formatCost = (cost: number) => usd.format(cost)
const formatCount = (n: number) => count.format(n)

export { advance, buildAxis, costJumps, findMarks, formatClock, formatCost, formatCount, formatSpan, playLength, stepAt, stepEnd, toShare, toTime }
export type { SessionAxis, SessionMark, SessionPiece, SessionStep, SessionStepKind, SessionStepStatus }
