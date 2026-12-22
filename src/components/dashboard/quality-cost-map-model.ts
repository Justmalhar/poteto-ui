type QualityCostPoint = {
  name: string
  /** Score from 0 to 1. */
  quality: number
  /** Dollars per 1,000 requests, or whatever `costLabel` says. */
  cost: number
  /** Traffic it serves now. Sets the size of the mark. */
  requests: number
  /** Graded answers behind the score. */
  samples: number
}

type Verdict = "frontier" | "beaten" | "unproven"
type JudgedPoint = QualityCostPoint & { verdict: Verdict; /** The choice that is at least as good and at least as cheap. */ beatenBy?: string }

/** Sorts by cost and says which points are worth their price. Points with too few samples neither win nor lose. */
function judge(points: QualityCostPoint[], minSamples: number): JudgedPoint[] {
  const proven = points.filter((p) => p.samples >= minSamples)
  return [...points]
    .sort((a, b) => a.cost - b.cost || b.quality - a.quality)
    .map((p) => {
      if (p.samples < minSamples) return { ...p, verdict: "unproven" }
      const better = proven
        .filter((o) => o.quality >= p.quality && o.cost <= p.cost && (o.quality > p.quality || o.cost < p.cost))
        .sort((a, b) => b.quality - a.quality || a.cost - b.cost)[0]
      return better ? { ...p, verdict: "beaten", beatenBy: better.name } : { ...p, verdict: "frontier" }
    })
}

/** 1, 2 and 5 steps inside the range, or only powers of ten when that would crowd the axis. */
function logTicks([min, max]: [number, number], limit: number) {
  const all: number[] = []
  for (let e = Math.floor(Math.log10(min)); e <= Math.ceil(Math.log10(max)); e++) for (const m of [1, 2, 5]) all.push(Number((m * 10 ** e).toPrecision(1)))
  const inside = all.filter((t) => t >= min && t <= max)
  return inside.length > limit ? inside.filter((t) => Number.isInteger(Number(Math.log10(t).toFixed(6)))) : inside
}

type Box = { x: number; y: number; w: number; h: number }
type Mark = { name: string; x: number; y: number; r: number }
const LABEL = { h: 16, char: 6.7 }
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/**
 * Finds a free spot beside each mark, in the order given, and leaves a mark unnamed when there is none.
 * A name may cross one of the `lines` only when every clear spot is taken.
 * The frontier runs down and to the right of its points, so labels try above and to the left first.
 */
function placeLabels(marks: Mark[], plot: Box, lines: Box[]) {
  const taken: Box[] = marks.map((m) => ({ x: m.x - m.r, y: m.y - m.r, w: m.r * 2, h: m.r * 2 }))
  const placed = new Map<string, { x: number; y: number }>()
  for (const m of marks) {
    const w = m.name.length * LABEL.char
    const gap = m.r + 4
    const spots: [number, number][] = [
      [m.x - w / 2, m.y - gap - LABEL.h],
      [m.x - gap - w, m.y - LABEL.h / 2],
      [m.x - w, m.y - gap - LABEL.h],
      [m.x + gap, m.y - LABEL.h / 2],
      [m.x, m.y - gap - LABEL.h],
      [m.x - w / 2, m.y + gap],
      [m.x, m.y + gap],
      [m.x - w, m.y + gap],
    ]
    const open = spots
      .map(([x, y]) => ({ x, y, w, h: LABEL.h }))
      .filter((b) => b.x >= plot.x && b.x + b.w <= plot.x + plot.w && b.y >= plot.y && b.y + b.h <= plot.y + plot.h && !taken.some((t) => overlaps(b, t)))
    const free = open.find((b) => !lines.some((l) => overlaps(b, l))) ?? open[0]
    if (!free) continue
    taken.push(free)
    placed.set(m.name, { x: free.x + w / 2, y: free.y + LABEL.h / 2 })
  }
  return placed
}

export { judge, logTicks, placeLabels }
export type { JudgedPoint, QualityCostPoint, Verdict }
