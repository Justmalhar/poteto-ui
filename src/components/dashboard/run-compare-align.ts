type CompareStepStatus = "done" | "failed" | "running"

type CompareStep = {
  id: string
  /** What the step is, such as the tool name. Steps with the same name are matched up. */
  name: string
  /** What it was called with. Two matched steps with different input are marked as changed. */
  input?: string
  output?: string
  status?: CompareStepStatus
  /** Seconds. */
  duration: number
  tokens?: number
  /** US dollars. */
  cost?: number
}

type CompareRunStatus = "succeeded" | "failed" | "running"

type CompareRun = {
  id: string
  label: string
  model: string
  status: CompareRunStatus
  /** How it ended, or what it is doing, in one sentence. */
  outcome: string
  /** In the order they ran. The run's time, tokens and cost are the sums of these. */
  steps: CompareStep[]
}

/** `same`: equal name, input and result. `changed`: equal name only. `other`: one side, or two unrelated steps in one place. */
type CompareRow = { type: "same" | "changed" | "other"; a?: CompareStep; b?: CompareStep }

const failed = (step: CompareStep) => step.status === "failed"

function rowType(a: CompareStep, b: CompareStep): CompareRow["type"] {
  if (a.name !== b.name) return "other"
  // A step that is still running has no result yet, so only its input can differ.
  const open = a.status === "running" || b.status === "running"
  return a.input === b.input && (open || failed(a) === failed(b)) ? "same" : "changed"
}

/**
 * Lines up two runs by longest common subsequence over step names, where an equal input breaks ties.
 * ponytail: a full n by m table, fine up to about a thousand steps a side; use Myers beyond that.
 */
function alignRuns(a: CompareStep[], b: CompareStep[]): CompareRow[] {
  const score = Array.from({ length: a.length + 1 }, () => new Float64Array(b.length + 1))
  const gain = (i: number, j: number) => (a[i].name !== b[j].name ? 0 : a[i].input === b[j].input ? 1.001 : 1)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) {
      const match = gain(i, j)
      score[i][j] = Math.max(score[i + 1][j], score[i][j + 1], match ? match + score[i + 1][j + 1] : 0)
    }

  const rows: CompareRow[] = []
  let onlyA: CompareStep[] = []
  let onlyB: CompareStep[] = []
  // Steps between two matches share rows, so the first place where the runs part reads side by side.
  const flush = () => {
    for (let k = 0; k < Math.max(onlyA.length, onlyB.length); k++) rows.push({ type: "other", a: onlyA[k], b: onlyB[k] })
    onlyA = []
    onlyB = []
  }
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    const match = gain(i, j)
    if (match && score[i][j] === match + score[i + 1][j + 1]) {
      flush()
      rows.push({ type: rowType(a[i], b[j]), a: a[i++], b: b[j++] })
    } else if (score[i][j] === score[i + 1][j]) onlyA.push(a[i++])
    else onlyB.push(b[j++])
  }
  onlyA.push(...a.slice(i))
  onlyB.push(...b.slice(j))
  flush()
  return rows
}

/** The first row where the runs differ. A row the running side has not come to yet is not a difference. */
function partingRow(rows: CompareRow[], a: CompareRun, b: CompareRun) {
  const lastA = rows.findLastIndex((r) => r.a)
  const lastB = rows.findLastIndex((r) => r.b)
  return rows.findIndex((row, i) => row.type !== "same" && !(a.status === "running" && i > lastA) && !(b.status === "running" && i > lastB))
}

type CompareTotals = { cost: number; seconds: number; tokens: number; steps: number }

const totals = (run: CompareRun): CompareTotals => ({
  cost: run.steps.reduce((sum, s) => sum + (s.cost ?? 0), 0),
  seconds: run.steps.reduce((sum, s) => sum + s.duration, 0),
  tokens: run.steps.reduce((sum, s) => sum + (s.tokens ?? 0), 0),
  steps: run.steps.length,
})

type CompareDelta = { direction: "less" | "more" | "same"; percent: number; small: boolean }

/** How b differs from a. Under 5% counts as small. */
function compareNumbers(a: number, b: number): CompareDelta | null {
  if (a === 0) return b === 0 ? { direction: "same", percent: 0, small: true } : null
  const change = (b - a) / a
  const percent = Math.round(Math.abs(change) * 100)
  return { direction: change === 0 ? "same" : change < 0 ? "less" : "more", percent, small: Math.abs(change) < 0.05 }
}

export { alignRuns, compareNumbers, partingRow, totals }
export type { CompareDelta, CompareRow, CompareRun, CompareRunStatus, CompareStep, CompareStepStatus, CompareTotals }
