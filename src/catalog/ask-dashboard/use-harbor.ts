"use client"

import * as React from "react"
import type { AskAnswer, AskAssumption, AskQuery, AskTile, AskTurn } from "@/components/templates/ask-dashboard-data"

// A made up kitchen supplier. Net revenue is paid orders less refunds, and every chart below is cut from the same totals.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
const NET = [412, 398, 451, 468, 502, 539]
const GROSS = [431, 415, 473, 492, 529, 566]
const USD: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 }
const HALF = "Jan 1 to Jun 30, 2026"

type Result = { question: string; answer: AskAnswer; query: AskQuery; assumptions?: AskAssumption[]; followUps?: string[] }

const byMonth = (values: number[], scale = 1) => MONTHS.map((month, i) => ({ month, value: values[i] * scale }))

function revenue(counted = "net"): Result {
  const net = counted === "net"
  const values = net ? NET : GROSS
  return {
    question: "How has revenue moved this year?",
    answer: {
      kind: "chart",
      data: {
        kind: "bar",
        title: "Revenue by month",
        source: "Paid orders",
        insight: net ? "Revenue fell once, in February, and has grown every month since." : "Before refunds the shape is the same, about 5% higher.",
        figure: { value: values.reduce((sum, value) => sum + value, 0) * 1000, label: "in six months" },
        categoryKey: "month",
        categoryLabel: "Month",
        series: [{ key: "value", label: net ? "Net revenue" : "Gross revenue" }],
        rows: byMonth(values, 1000),
        format: USD,
        summary: `Revenue rose from ${values[0]} thousand dollars in January to ${values[5]} thousand in June`,
      },
    },
    query: {
      source: "sales.orders",
      range: HALF,
      read: "18,204 read",
      rows: 6,
      sql: `SELECT date_trunc('month', paid_at) AS month,\n       sum(total${net ? " - refunded" : ""}) AS revenue\nFROM sales.orders\nWHERE status = 'paid'\n  AND paid_at >= '2026-01-01'\n  AND paid_at < '2026-07-01'\nGROUP BY 1\nORDER BY 1`,
    },
    assumptions: [
      {
        id: "revenue",
        label: "Revenue",
        value: counted,
        options: [
          { value: "net", label: "Paid, less refunds" },
          { value: "gross", label: "Paid, before refunds" },
        ],
      },
    ],
    followUps: ["Which channels brought it in?", "What share gets refunded?"],
  }
}

const CHANNELS: Result = {
  question: "Which channels brought it in?",
  answer: {
    kind: "chart",
    data: {
      kind: "donut",
      title: "Revenue by channel",
      source: "Paid orders",
      insight: "The online store brings in half. Wholesale is second at 27%.",
      categoryKey: "channel",
      categoryLabel: "Channel",
      series: [{ key: "value", label: "Net revenue" }],
      rows: [
        { channel: "Online store", value: 1412000 },
        { channel: "Wholesale", value: 748000 },
        { channel: "Marketplaces", value: 436000 },
        { channel: "Retail", value: 174000 },
      ],
      format: { ...USD, notation: "compact", maximumFractionDigits: 2 },
      summary: "Online store 1.41 million dollars, wholesale 748 thousand, marketplaces 436 thousand, retail 174 thousand",
    },
  },
  query: {
    source: "sales.orders",
    range: HALF,
    read: "18,204 read",
    rows: 4,
    sql: `SELECT channel,\n       sum(total - refunded) AS revenue\nFROM sales.orders\nWHERE status = 'paid'\n  AND paid_at >= '2026-01-01'\n  AND paid_at < '2026-07-01'\nGROUP BY channel\nORDER BY revenue DESC`,
  },
  assumptions: revenue().assumptions,
  followUps: ["Who are the biggest wholesale accounts?", "What share gets refunded?"],
}

function refunds(counted = "value"): Result {
  const value = counted === "value"
  const rates = value ? GROSS.map((gross, i) => Math.round(((gross - NET[i]) / gross) * 1000) / 1000) : [0.031, 0.03, 0.033, 0.035, 0.037, 0.034]
  const [top, last] = value ? ["5.1%", "4.8%"] : ["3.7%", "3.4%"]
  return {
    question: "What share gets refunded?",
    answer: {
      kind: "chart",
      data: {
        kind: "line",
        title: "Refund rate",
        source: value ? "Share of money" : "Share of orders",
        insight: `Refunds peaked at ${top} in May and eased to ${last} in June.`,
        categoryKey: "month",
        categoryLabel: "Month",
        series: [{ key: "value", label: "Refunded" }],
        rows: byMonth(rates),
        format: { style: "percent", maximumFractionDigits: 1 },
        summary: `Refund rate by month, with a peak of ${top} in May and ${last} in June`,
      },
    },
    query: {
      source: "sales.orders",
      range: HALF,
      read: "18,204 read",
      rows: 6,
      sql: `SELECT date_trunc('month', paid_at) AS month,\n       ${value ? "sum(refunded) / sum(total)" : "avg((refunded > 0)::int)"} AS refund_rate\nFROM sales.orders\nWHERE status = 'paid'\n  AND paid_at >= '2026-01-01'\n  AND paid_at < '2026-07-01'\nGROUP BY 1\nORDER BY 1`,
    },
    assumptions: [
      {
        id: "rate",
        label: "Refund rate",
        value: counted,
        options: [
          { value: "value", label: "Money refunded" },
          { value: "orders", label: "Orders refunded" },
        ],
      },
    ],
    followUps: ["Which channels brought it in?", "Who are the biggest wholesale accounts?"],
  }
}

const WHOLESALE: Result = {
  question: "Who are the biggest wholesale accounts?",
  answer: {
    kind: "table",
    data: {
      title: "Top wholesale accounts",
      source: "Net revenue",
      columns: [
        { key: "account", label: "Account" },
        { key: "orders", label: "Orders", type: "number" },
        { key: "revenue", label: "Revenue", type: "number", format: USD },
      ],
      rows: [
        { account: "Marlow Hotels", orders: 212, revenue: 128400 },
        { account: "Fennel and Co", orders: 187, revenue: 96250 },
        { account: "Osprey Kitchens", orders: 141, revenue: 84900 },
        { account: "Juniper Street", orders: 118, revenue: 61300 },
        { account: "Bram Catering", orders: 96, revenue: 47150 },
      ],
    },
  },
  query: {
    source: "sales.orders, crm.accounts",
    range: HALF,
    read: "2,318 read",
    rows: 5,
    matched: 64,
    sql: `SELECT a.name AS account,\n       count(*) AS orders,\n       sum(o.total - o.refunded) AS revenue\nFROM sales.orders o\nJOIN crm.accounts a ON a.id = o.account_id\nWHERE o.channel = 'wholesale'\n  AND o.status = 'paid'\n  AND o.paid_at >= '2026-01-01'\n  AND o.paid_at < '2026-07-01'\nGROUP BY a.name\nORDER BY revenue DESC\nLIMIT 5`,
  },
  followUps: ["Which channels brought it in?"],
}

export const HARBOR = { title: "Harbor weekly review", source: "Harbor warehouse, synced 09:12" }
export const QUESTIONS = [revenue().question, CHANNELS.question, WHOLESALE.question]

function answerFor(question: string): Result | null {
  const text = question.toLowerCase()
  if (/channel/.test(text)) return CHANNELS
  if (/refund/.test(text)) return refunds()
  if (/wholesale|account|customer/.test(text)) return WHOLESALE
  if (/revenue|sales|month/.test(text)) return revenue()
  return null
}

const turnOf = (id: string, result: Result, more?: Partial<AskTurn>): AskTurn => ({ id, status: "ready", ...result, ...more })
const tileOf = (id: string, { question, answer, query, assumptions }: Result, more?: Partial<AskTile>): AskTile => ({ id, question, answer, query, assumptions, updated: "Refreshed 09:12", ...more })

export const TURNS: AskTurn[] = [turnOf("t1", revenue(), { pin: "pinned" }), turnOf("t2", refunds())]
export const TILES: AskTile[] = [tileOf("t1", revenue(), { wide: true }), tileOf("channels", CHANNELS), tileOf("wholesale", WHOLESALE)]

export const HARD_TURNS: AskTurn[] = [
  { id: "h1", question: "What did we pay each supplier in March?", status: "denied", query: { source: "finance.payouts", range: "Mar 1 to Mar 31, 2026", sql: "SELECT supplier, sum(amount) AS paid\nFROM finance.payouts\nWHERE paid_at >= '2026-03-01'\n  AND paid_at < '2026-04-01'\nGROUP BY supplier" }, note: "finance.payouts is limited to the finance team. Nothing was read. Priya Raman can give you access.", fixes: [{ id: "access", label: "Ask Priya for access" }] },
  { id: "h2", question: "Any orders to Iceland last week?", status: "empty", query: { source: "sales.orders", range: "Jun 22 to Jun 28, 2026", read: "731 read", rows: 0, sql: "SELECT *\nFROM sales.orders\nWHERE ship_country = 'IS'\n  AND paid_at >= '2026-06-22'\n  AND paid_at < '2026-06-29'" }, note: "The query ran, but nothing shipped to Iceland in those seven days. The last order was on May 9.", fixes: [{ id: "widen", label: "Look at the whole year" }] },
  { id: "h3", question: "Show page views by product for the last two years", status: "review", query: { source: "web.page_views", range: "Jul 1, 2024 to Jun 30, 2026", sql: "SELECT product_id, count(*) AS views\nFROM web.page_views\nWHERE viewed_at >= '2024-07-01'\n  AND viewed_at < '2026-07-01'\nGROUP BY product_id\nORDER BY views DESC" }, note: "This reads 412 GB, takes about 3 minutes and costs about $2.06. Check it before it runs.", fixes: [{ id: "run", label: "Run it" }, { id: "narrow", label: "Last 30 days, $0.09" }] },
]
export const HARD_TILES: AskTile[] = [
  tileOf("t1", revenue(), { status: "failed", updated: "From Monday 09:12", reason: "The warehouse did not answer in 30 seconds." }),
  tileOf("refunds", refunds(), { status: "stale", updated: "3 days old" }),
  tileOf("wholesale", WHOLESALE, { status: "refreshing" }),
]

/** Stands in for a server: every state change below is what an API would send back. */
export function useHarbor(initial: { turns?: AskTurn[]; tiles?: AskTile[] } = {}) {
  const [turns, setTurns] = React.useState(initial.turns ?? [])
  const [tiles, setTiles] = React.useState(initial.tiles ?? [])
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const next = React.useRef(100)

  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach(clearTimeout)
  }, [])

  const later = (key: string, ms: number, run: () => void) => {
    clearTimeout(timers.current.get(key))
    timers.current.set(key, setTimeout(run, ms))
  }
  const patch = (id: string, change: Partial<AskTurn>) => setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change } : turn)))
  const patchTile = (id: string, change: Partial<AskTile>) => setTiles((all) => all.map((tile) => (tile.id === id ? { ...tile, ...change } : tile)))

  const finish = (id: string, result: Result | null) =>
    patch(id, result ? { status: "ready", note: undefined, fixes: undefined, answer: result.answer, query: result.query, assumptions: result.assumptions, followUps: result.followUps } : { status: "empty", heading: "Not in this data", note: "This sample only holds revenue, channels, refunds and wholesale accounts.", fixes: [{ id: "revenue", label: "Show revenue instead" }] })

  const rerun = (id: string, change: (item: { answer: AskAnswer; query: AskQuery; assumptions?: AskAssumption[] }) => Partial<AskTile>) => {
    const tile = tiles.find((entry) => entry.id === id)
    const turn = turns.find((entry) => entry.id === id)
    // A pinned turn and its tile share an id here, so the one on the dashboard is the one that changes.
    if (tile) {
      patchTile(id, { status: "refreshing" })
      later(id, 1100, () => patchTile(id, { ...change(tile), status: "fresh", updated: "Refreshed just now" }))
    }
    if (turn) {
      patch(id, { status: "running", note: undefined, fixes: undefined })
      later(`turn-${id}`, 1100, () => {
        const { answer = turn.answer, query = turn.query, assumptions = turn.assumptions } = turn.answer && turn.query ? change({ answer: turn.answer, query: turn.query, assumptions: turn.assumptions }) : {}
        if (answer) patch(id, { status: "ready", answer, query, assumptions })
        else finish(id, answerFor(turn.question))
      })
    }
  }

  const onAsk = (question: string) => {
    const id = `q${next.current++}`
    const result = answerFor(question)
    setTurns((all) => [...all, { id, question, status: "writing" }])
    later(`turn-${id}`, 1000, () => {
      patch(id, { status: "running", query: result?.query })
      later(`turn-${id}`, 1300, () => finish(id, result))
    })
  }

  return {
    turns,
    tiles,
    onAsk,
    onTilesChange: (all: AskTile[]) => {
      setTiles(all)
      setTurns((list) => list.map((turn) => (turn.pin === "pinned" && !all.some((tile) => tile.id === turn.id) ? { ...turn, pin: undefined } : turn.pin === undefined && all.some((tile) => tile.id === turn.id) ? { ...turn, pin: "pinned" } : turn)))
    },
    onStop: () =>
      setTurns((all) =>
        all.map((turn) => {
          if (turn.status !== "writing" && turn.status !== "running") return turn
          clearTimeout(timers.current.get(`turn-${turn.id}`))
          return turn.answer ? { ...turn, status: "ready" } : { ...turn, status: "stopped", note: "Nothing was saved.", fixes: [{ id: "again", label: "Ask again" }] }
        })
      ),
    onNewQuestion: () => setTurns([]),
    onPin: (id: string) => {
      const turn = turns.find((entry) => entry.id === id)
      if (!turn?.answer || !turn.query) return
      const { question, answer, query, assumptions } = turn
      patch(id, { pin: "saving" })
      later(`pin-${id}`, 700, () => {
        patch(id, { pin: "pinned" })
        setTiles((all) => [...all, { id, question, answer, query, assumptions, updated: "Pinned just now" }])
      })
    },
    onRefresh: (ids: string[]) =>
      ids.forEach((id, i) => {
        patchTile(id, { status: "refreshing" })
        later(id, 900 + i * 350, () => patchTile(id, { status: "fresh", reason: undefined, updated: "Refreshed just now" }))
      }),
    onRunQuery: (id: string, sql: string) => rerun(id, (item) => ({ query: { ...item.query, sql } })),
    onCorrect: (id: string, _assumption: string, value: string) => rerun(id, (item) => {
      const recount = { "Revenue by month": revenue, "Refund rate": refunds }[item.answer.data.title]
      if (recount) {
        const { answer, query, assumptions } = recount(value)
        return { answer, query, assumptions }
      }
      return { query: { ...item.query, sql: value === "gross" ? item.query.sql.replace("total - refunded", "total") : CHANNELS.query.sql }, assumptions: item.assumptions?.map((entry) => ({ ...entry, value })), answer: channelAnswer(value) }
    }),
    onFix: (id: string, fix: string) => {
      if (fix === "access") return patch(id, { note: "Request sent to Priya Raman. You will hear back by email.", fixes: [] })
      if (fix === "revenue") return onAsk(QUESTIONS[0])
      if (fix === "again") {
        const turn = turns.find((entry) => entry.id === id)
        return turn && onAsk(turn.question)
      }
      patch(id, { status: "running", note: undefined, fixes: undefined })
      later(`turn-${id}`, 1400, () => patch(id, fix === "widen" ? ICELAND : fix === "narrow" ? { ...VIEWS, query: { ...VIEWS.query, range: "Jun 1 to Jun 30, 2026", read: "38 million read" } } : VIEWS))
    },
    onKindChange: (id: string, kind: "line" | "bar" | "donut") =>
      setTurns((all) => all.map((turn) => (turn.id === id && turn.answer?.kind === "chart" ? { ...turn, answer: { kind: "chart", data: { ...turn.answer.data, kind } } } : turn))),
  }
}

// Refunds by channel are 78, 31, 22 and 5 thousand, which is the 136 thousand between gross and net.
function channelAnswer(counted: string): AskAnswer {
  if (counted === "net" || CHANNELS.answer.kind !== "chart") return CHANNELS.answer
  const refunds = [78000, 31000, 22000, 5000]
  const { data } = CHANNELS.answer
  return { kind: "chart", data: { ...data, insight: "Before refunds the order is the same. The online store gives back the most.", rows: data.rows.map((row, i) => ({ ...row, value: Number(row.value) + refunds[i] })) } }
}

const ICELAND: Partial<AskTurn> = {
  status: "ready",
  answer: { kind: "table", data: { title: "Orders to Iceland", source: "This year", columns: [{ key: "order", label: "Order" }, { key: "paid", label: "Paid" }, { key: "total", label: "Total", type: "number", format: USD }], rows: [{ order: "HS-20417", paid: "May 9", total: 318 }, { order: "HS-19862", paid: "Mar 27", total: 164 }, { order: "HS-18930", paid: "Feb 2", total: 92 }] } },
  query: { source: "sales.orders", range: HALF, read: "18,204 read", rows: 3, sql: "SELECT id, paid_at, total\nFROM sales.orders\nWHERE ship_country = 'IS'\n  AND paid_at >= '2026-01-01'\nORDER BY paid_at DESC" },
}

const VIEWS = {
  status: "ready",
  answer: { kind: "chart", data: { kind: "bar", title: "Views by product", source: "Top five", insight: "The cast iron pan is seen twice as often as anything else.", categoryKey: "product", categoryLabel: "Product", series: [{ key: "value", label: "Share of views" }], rows: [{ product: "Iron pan", value: 0.24 }, { product: "Bread knife", value: 0.12 }, { product: "Stock pot", value: 0.1 }, { product: "Kettle", value: 0.09 }, { product: "Peeler", value: 0.05 }], format: { style: "percent" }, summary: "Iron pan 24 percent, bread knife 12, stock pot 10, kettle 9, peeler 5" } },
  query: { source: "web.page_views", range: "Jul 1, 2024 to Jun 30, 2026", read: "1.7 billion read", rows: 5, matched: 1284, sql: "SELECT product_id, count(*) AS views\nFROM web.page_views\nGROUP BY product_id\nORDER BY views DESC\nLIMIT 5" },
} satisfies Partial<AskTurn>
