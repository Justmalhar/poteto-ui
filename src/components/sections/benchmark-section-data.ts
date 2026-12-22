type BenchmarkModel = { id: string; name: string; detail?: string; own?: boolean }

type BenchmarkResult = {
  id: string
  name: string
  /** What the test asks, in one line. */
  description: string
  /** By model id. Leave a model out, or use null, when nobody has a figure for it. */
  scores: Record<string, number | null>
  source: { label: string; href?: string }
  date: string
  settings: string
}

type BenchmarkMetric = {
  id: string
  label: string
  better: "higher" | "lower"
  prefix?: string
  suffix?: string
  decimals?: number
  /** The end of every bar's axis. It always starts at zero. */
  max: number
  results: BenchmarkResult[]
}

// Every model, test, lab and figure here is invented.
const BENCHMARK_MODELS: BenchmarkModel[] = [
  { id: "russet", name: "Russet 2", detail: "Ours", own: true },
  { id: "kestrel", name: "Kestrel Large", detail: "Example lab" },
  { id: "moss", name: "Moss 70B", detail: "Example lab" },
  { id: "alder", name: "Alder Mini", detail: "Example lab" },
]

const BENCHMARK_METRICS: BenchmarkMetric[] = [
  {
    id: "accuracy",
    label: "Accuracy",
    better: "higher",
    suffix: "%",
    decimals: 1,
    max: 100,
    results: [
      {
        id: "tickets",
        name: "Ticket Bench",
        description: "Resolve a support ticket without help",
        scores: { russet: 81.4, kestrel: 78.9, moss: 71.2, alder: 62.5 },
        source: { label: "Example report 12", href: "#report-12" },
        date: "Oct 3, 2026",
        settings: "500 tickets, 3 runs, tools on",
      },
      {
        id: "ledger",
        name: "Ledger QA",
        description: "Answer from a 90 page financial filing",
        scores: { russet: 74.6, kestrel: 79.3, moss: 68.8, alder: null },
        source: { label: "Example report 14", href: "#report-14" },
        date: "Sep 19, 2026",
        settings: "240 questions, 1 run, no tools",
      },
      {
        id: "patch",
        name: "Patchwork",
        description: "Fix a failing test in a real repository",
        scores: { russet: 58.2, kestrel: 55.1, moss: null, alder: 31.7 },
        source: { label: "Example report 15", href: "#report-15" },
        date: "Oct 7, 2026",
        settings: "300 issues, 5 runs, tools on",
      },
    ],
  },
  {
    id: "speed",
    label: "Time to finish",
    better: "lower",
    suffix: " s",
    max: 120,
    results: [
      {
        id: "tickets",
        name: "Ticket Bench",
        description: "Median time for one ticket",
        scores: { russet: 41, kestrel: 66, moss: 58, alder: 24 },
        source: { label: "Example report 12", href: "#report-12" },
        date: "Oct 3, 2026",
        settings: "500 tickets, one region, no cache",
      },
      {
        id: "ledger",
        name: "Ledger QA",
        description: "Median time for one question",
        scores: { russet: 18, kestrel: 22, moss: 31, alder: null },
        source: { label: "Example report 14", href: "#report-14" },
        date: "Sep 19, 2026",
        settings: "240 questions, one region, no cache",
      },
      {
        id: "patch",
        name: "Patchwork",
        description: "Median time for one fix",
        scores: { russet: 96, kestrel: 112, moss: null, alder: 71 },
        source: { label: "Example report 15", href: "#report-15" },
        date: "Oct 7, 2026",
        settings: "300 issues, one region, no cache",
      },
    ],
  },
  {
    id: "cost",
    label: "Cost",
    better: "lower",
    prefix: "$",
    decimals: 2,
    max: 1,
    results: [
      {
        id: "tickets",
        name: "Ticket Bench",
        description: "Average cost of one ticket",
        scores: { russet: 0.11, kestrel: 0.34, moss: 0.09, alder: 0.03 },
        source: { label: "Example report 12", href: "#report-12" },
        date: "Oct 3, 2026",
        settings: "List prices on the test date",
      },
      {
        id: "ledger",
        name: "Ledger QA",
        description: "Average cost of one question",
        scores: { russet: 0.22, kestrel: 0.51, moss: 0.17, alder: null },
        source: { label: "Example report 14", href: "#report-14" },
        date: "Sep 19, 2026",
        settings: "List prices on the test date",
      },
      {
        id: "patch",
        name: "Patchwork",
        description: "Average cost of one fix",
        scores: { russet: 0.47, kestrel: 0.92, moss: null, alder: 0.12 },
        source: { label: "Example report 15", href: "#report-15" },
        date: "Oct 7, 2026",
        settings: "List prices on the test date",
      },
    ],
  },
]

const formatScore = (metric: BenchmarkMetric, value: number) =>
  `${metric.prefix ?? ""}${value.toLocaleString("en-US", { minimumFractionDigits: metric.decimals ?? 0, maximumFractionDigits: metric.decimals ?? 0 })}${metric.suffix ?? ""}`

// Ties share the mark, and a missing score never wins.
function bestScore(metric: BenchmarkMetric, result: BenchmarkResult) {
  const scores = Object.values(result.scores).filter((score): score is number => score !== null)
  if (!scores.length) return null
  return metric.better === "higher" ? Math.max(...scores) : Math.min(...scores)
}

export { BENCHMARK_MODELS, BENCHMARK_METRICS, formatScore, bestScore }
export type { BenchmarkModel, BenchmarkMetric, BenchmarkResult }
