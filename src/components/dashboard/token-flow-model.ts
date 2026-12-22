type FlowMeasure = "tokens" | "cost" | "requests"
type FlowColumn = "source" | "model" | "outcome"

/** Usage for one source, model and outcome together, so a path can be followed end to end. */
type TokenFlowRecord = {
  source: string
  model: string
  outcome: string
  /** The work bought nothing, such as a failed run or the first try of a retry. */
  wasted?: boolean
} & Record<FlowMeasure, number>

/** One name isolates a node, two isolate a ribbon. */
type FlowPick = Partial<Record<FlowColumn, string>>
type Amount = { total: number; wasted: number }
type FlowNode = Amount & { name: string; column: FlowColumn }

const COLUMNS: { key: FlowColumn; label: string }[] = [
  { key: "source", label: "Source" },
  { key: "model", label: "Model" },
  { key: "outcome", label: "Outcome" },
]

const matches = (r: TokenFlowRecord, pick: FlowPick) => COLUMNS.every(({ key }) => pick[key] === undefined || pick[key] === r[key])

function amount(records: TokenFlowRecord[], measure: FlowMeasure, pick: FlowPick = {}): Amount {
  let total = 0
  let wasted = 0
  for (const r of records) {
    if (!matches(r, pick)) continue
    total += r[measure]
    if (r.wasted) wasted += r[measure]
  }
  return { total, wasted }
}

/** Renames everything under `minShare` of a column to Other. A lone small flow keeps its name. Outcomes never fold: a small failure is still a failure. */
function fold(records: TokenFlowRecord[], measure: FlowMeasure, minShare: number) {
  const grand = amount(records, measure).total
  const rename = (column: "source" | "model") => {
    const names = [...new Set(records.map((r) => r[column]))]
    const small = new Set(names.filter((name) => amount(records, measure, { [column]: name }).total < grand * minShare))
    return (name: string) => (small.size > 1 && small.has(name) ? `Other (${small.size})` : name)
  }
  const source = rename("source")
  const model = rename("model")
  return records.filter((r) => r[measure] > 0).map((r) => ({ ...r, source: source(r.source), model: model(r.model) }))
}

/** Nodes in reading order: biggest first, Other last, and wasted outcomes under the useful ones. */
function nodesOf(records: TokenFlowRecord[], measure: FlowMeasure): FlowNode[] {
  return COLUMNS.flatMap(({ key }) =>
    [...new Set(records.map((r) => r[key]))]
      .map((name) => ({ name, column: key, ...amount(records, measure, { [key]: name }) }))
      .sort((a, b) => {
        const last = (n: FlowNode) => (key === "outcome" ? n.wasted > 0 : n.name.startsWith("Other ("))
        return Number(last(a)) - Number(last(b)) || b.total - a.total
      })
  )
}

function linksOf(records: TokenFlowRecord[], measure: FlowMeasure, nodes: FlowNode[]) {
  const at = (column: FlowColumn, name: string) => nodes.findIndex((n) => n.column === column && n.name === name)
  const links = new Map<string, { source: number; target: number; value: number; pick: FlowPick }>()
  for (const r of records) {
    for (const [from, to] of [["source", "model"], ["model", "outcome"]] as const) {
      const source = at(from, r[from])
      const target = at(to, r[to])
      const link = links.get(`${source}-${target}`) ?? { source, target, value: 0, pick: { [from]: r[from], [to]: r[to] } }
      link.value += r[measure]
      links.set(`${source}-${target}`, link)
    }
  }
  return [...links.values()]
}

export { amount, COLUMNS, fold, linksOf, matches, nodesOf }
export type { Amount, FlowColumn, FlowMeasure, FlowNode, FlowPick, TokenFlowRecord }
