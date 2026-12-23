"use client"

import * as React from "react"
import { WorkflowCanvas, type WorkflowRun } from "@/components/templates/workflow-canvas"
import { LEAD_GRAPH, LEAD_RUN } from "@/catalog/workflow-canvas/sample"

type Choice = { at: number; branch: string }
type Beat = { id: string; from: number; to: number; cost?: number; tries?: number }

const TICK = 0.2
const ASK_AT = 5.4
// Seconds from the start. The beats after the question count from the answer.
const BEFORE: Beat[] = [
  { id: "request", from: 0.4, to: 1 },
  { id: "company", from: 1, to: 4.4, cost: 0.004, tries: 2 },
  { id: "size", from: 4.4, to: ASK_AT },
]
const ROUNDS = [1, 2]
const ROUND = 3
const SEND_AT = ROUNDS.length * ROUND + 0.8

// What a server would send while the run goes on.
function runAt(clock: number, choice: Choice | null, stopped: boolean): WorkflowRun {
  const steps: WorkflowRun["steps"] = {}
  const play = ({ id, from, to, cost, tries }: Beat, now: number) => {
    if (now < from) return
    const going = now < to
    const retried = tries && now > (from + to) / 2
    steps[id] = { ...LEAD_RUN.steps[id], status: going ? "running" : "done", seconds: Math.min(now, to) - from, cost: going ? undefined : cost, attempt: tries && (retried ? tries : 1), attempts: tries && 3, output: going ? undefined : LEAD_RUN.steps[id]?.output }
  }
  for (const beat of BEFORE) play(beat, clock)
  let status: WorkflowRun["status"] = "running"
  if (clock >= ASK_AT) {
    steps.link = { status: "skipped" }
    steps.fit = { status: "skipped" }
    steps.ask = { status: "waiting", seconds: clock - ASK_AT, question: LEAD_RUN.steps.ask?.question }
    status = "waiting"
  }
  if (choice) {
    const now = clock - choice.at
    status = "running"
    steps.ask = { status: "done", seconds: choice.at - ASK_AT, branch: choice.branch, output: "Maya Chen decided." }
    if (choice.branch === "person") {
      for (const id of ["polish", "write", "send"]) steps[id] = { status: "skipped" }
      play({ id: "assign", from: 0, to: 1.6 }, now)
      if (now >= 1.6) status = "done"
    } else {
      steps.assign = { status: "skipped" }
      const round = Math.min(ROUNDS.length, Math.floor(now / ROUND) + 1)
      const inRound = now - (round - 1) * ROUND
      const looping = now < ROUNDS.length * ROUND
      const writing = looping && inRound > 0.6
      steps.polish = { status: looping ? "running" : "done", round, rounds: 3, seconds: Math.min(now, ROUNDS.length * ROUND), branch: looping ? undefined : "done", output: looping ? undefined : LEAD_RUN.steps.polish?.output }
      if (now > 0.6) steps.write = { status: writing ? "running" : "done", seconds: looping ? now - 0.6 * round : 4.8, cost: 0.0156 * (looping ? round - 1 : 2), output: LEAD_RUN.steps.write?.output }
      play({ id: "send", from: SEND_AT - 0.8, to: SEND_AT + 0.8, cost: 0.0004 }, now)
      if (now >= SEND_AT + 0.8) status = "done"
    }
  }
  if (stopped && status !== "done") {
    status = "cancelled"
    for (const [id, step] of Object.entries(steps)) if (step?.status === "running" || step?.status === "waiting") steps[id] = { ...step, status: "cancelled" }
  }
  return { name: "Run 1,285", status, seconds: clock, steps }
}

export default function WorkflowCanvasLive() {
  const [graph, setGraph] = React.useState(LEAD_GRAPH)
  const [clock, setClock] = React.useState<number | null>(0)
  const [choice, setChoice] = React.useState<Choice | null>(null)
  const [stopped, setStopped] = React.useState(false)
  const run = clock === null ? undefined : runAt(clock, choice, stopped)
  const live = run?.status === "running" || run?.status === "waiting"

  React.useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setClock((now) => (now ?? 0) + TICK), TICK * 1000)
    return () => clearInterval(timer)
  }, [live])

  const start = (at: number | null) => {
    setClock(at)
    setChoice(null)
    setStopped(false)
  }

  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <WorkflowCanvas
        title="Answer demo requests"
        graph={graph}
        onGraphChange={setGraph}
        run={run}
        onRun={() => start(0)}
        onStop={() => setStopped(true)}
        onRunClose={() => start(null)}
        onDecide={(_, branch) => setChoice({ at: clock ?? 0, branch })}
      />
    </div>
  )
}
