"use client"

import * as React from "react"
import { AGENTS, pickScript, type AgentId, type RunScript, type RunStep } from "@/components/templates/multi-agent-chat-data"

type RunStatus = "running" | "paused" | "stopped" | "done"
type AgentStatus = "idle" | "working" | "done"

type Run = { id: string; prompt: string; script: RunScript; index: number; shown: number; status: RunStatus }

const TICK_MS = 45
const START_MS = 450
const HANDOFF_MS = 650

let seq = 0

function advance(text: string, from: number, words: number) {
  const match = text.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : text.length
}

const stepText = (step: RunStep) => (step.kind === "say" || step.kind === "plan" ? step.text : "")

/** One timer per state change: the step under the cursor decides how long to wait and what moves next. */
function nextState(run: Run): { delay: number; next: Run } {
  const step = run.script.steps[run.index]
  if (!step) return { delay: 0, next: { ...run, status: "done" } }
  const forward = { ...run, index: run.index + 1, shown: 0 }
  if (step.kind === "handoff") return { delay: HANDOFF_MS, next: forward }
  if (step.kind === "tool") return { delay: step.ms, next: forward }
  const text = stepText(step)
  if (run.shown >= text.length) return { delay: START_MS, next: forward }
  return { delay: run.shown === 0 ? START_MS : TICK_MS, next: { ...run, shown: advance(text, run.shown, 3) } }
}

function agentStatus(run: Run | undefined, id: AgentId): AgentStatus {
  if (!run) return "idle"
  const owned = run.script.steps.flatMap((step, index) => (step.agent === id ? [index] : []))
  if (owned.length === 0) return "idle"
  if (run.status === "done" || owned.every((index) => index < run.index)) return "done"
  if (run.script.steps[run.index]?.agent === id && run.status !== "stopped") return "working"
  return "idle"
}

function agentProgress(run: Run | undefined, id: AgentId) {
  if (!run) return 0
  const owned = run.script.steps.flatMap((step, index) => (step.agent === id ? [index] : []))
  if (owned.length === 0) return 0
  return owned.filter((index) => index < run.index || run.status === "done").length / owned.length
}

function useAgentRun() {
  const [runs, setRuns] = React.useState<Run[]>([])
  const active = runs[runs.length - 1]
  const live = active?.status === "running"

  React.useEffect(() => {
    if (!active || active.status !== "running") return
    const { delay, next } = nextState(active)
    const timer = setTimeout(() => setRuns((prev) => prev.map((run) => (run.id === next.id ? next : run))), delay)
    return () => clearTimeout(timer)
  }, [active])

  const setStatus = (status: RunStatus) =>
    setRuns((prev) => prev.map((run, index) => (index === prev.length - 1 && run.status !== "done" ? { ...run, status } : run)))

  const start = (prompt: string) => {
    const text = prompt.trim()
    if (!text || live || active?.status === "paused") return
    setRuns((prev) => [
      ...prev.map((run) => (run.status === "done" ? run : { ...run, status: "stopped" as const })),
      { id: `run${++seq}`, prompt: text, script: pickScript(text), index: 0, shown: 0, status: "running" },
    ])
  }

  return {
    runs,
    active,
    busy: live || active?.status === "paused",
    start,
    pause: () => setStatus("paused"),
    resume: () => setStatus("running"),
    stop: () => setStatus("stopped"),
    reset: () => setRuns([]),
    statusOf: (id: AgentId) => agentStatus(active, id),
    progressOf: (id: AgentId) => agentProgress(active, id),
  }
}

type AgentRun = ReturnType<typeof useAgentRun>

const agentById = (id: AgentId) => AGENTS.find((agent) => agent.id === id) ?? AGENTS[0]

export { useAgentRun, agentById, agentStatus }
export type { AgentRun, AgentStatus, Run, RunStatus }
