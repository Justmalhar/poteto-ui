"use client"

import * as React from "react"
import { STEPS, TASKS, type CodeStep } from "@/components/templates/coding-agent-data"

type SessionStatus = "running" | "waiting" | "stopped" | "done"
type Decision = "approved" | "denied"

type Session = { prompt: string; index: number; shown: number; status: SessionStatus; decision?: Decision }

const TICK_MS = 45
const LINE_MS = 140
const START_MS = 500

function advance(text: string, from: number, words: number) {
  const match = text.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : text.length
}

const applies = (step: CodeStep, decision?: Decision) => !step.when || step.when === decision

/** Index of the next step that applies, skipping the branch the approval did not take. */
function nextIndex(from: number, decision?: Decision) {
  let index = from
  while (index < STEPS.length && !applies(STEPS[index], decision)) index++
  return index
}

function nextState(session: Session): { delay: number; next: Session } | null {
  const step = STEPS[session.index]
  if (!step) return { delay: 0, next: { ...session, status: "done" } }
  const forward = { ...session, index: nextIndex(session.index + 1, session.decision), shown: 0 }
  switch (step.kind) {
    case "approve":
      return session.status === "waiting" ? null : { delay: 400, next: { ...session, status: "waiting" } }
    case "tasks":
      return { delay: 600, next: forward }
    case "tool":
      return { delay: step.ms, next: forward }
    case "terminal":
      if (session.shown >= step.lines.length) return { delay: 500, next: forward }
      return { delay: session.shown === 0 ? 600 : LINE_MS, next: { ...session, shown: session.shown + 1 } }
    case "say":
      if (session.shown >= step.text.length) return { delay: START_MS, next: forward }
      return { delay: session.shown === 0 ? START_MS : TICK_MS, next: { ...session, shown: advance(step.text, session.shown, 3) } }
  }
}

/** True once the step has finished, so its effects (diff lines, task ticks) are visible. */
function passed(session: Session | null, index: number) {
  if (!session) return false
  return session.status === "done" || index < session.index
}

function useCodingSession() {
  const [session, setSession] = React.useState<Session | null>(null)

  React.useEffect(() => {
    if (!session || (session.status !== "running" && session.status !== "waiting")) return
    const step = nextState(session)
    if (!step) return
    const timer = setTimeout(() => setSession(step.next), step.delay)
    return () => clearTimeout(timer)
  }, [session])

  const busy = session?.status === "running" || session?.status === "waiting"

  const decide = (decision: Decision) =>
    setSession((prev) =>
      prev && prev.status === "waiting" ? { ...prev, decision, status: "running", index: nextIndex(prev.index + 1, decision), shown: 0 } : prev
    )

  const changed = STEPS.flatMap((step, index) => (step.kind === "tool" && step.edits && passed(session, index) ? [step.edits] : []))
  const tasks = TASKS.map((label, task) => ({
    id: `t${task}`,
    label,
    done: STEPS.some((step, index) => step.task === task && applies(step, session?.decision) && passed(session, index)),
  }))

  return {
    session,
    busy,
    changed,
    tasks,
    start: (prompt: string) => {
      const text = prompt.trim()
      if (!text || busy) return
      setSession({ prompt: text, index: 0, shown: 0, status: "running" })
    },
    stop: () => setSession((prev) => (prev && prev.status !== "done" ? { ...prev, status: "stopped" } : prev)),
    approve: () => decide("approved"),
    deny: () => decide("denied"),
    reset: () => setSession(null),
  }
}

type CodingSession = ReturnType<typeof useCodingSession>

export { useCodingSession, passed, applies }
export type { CodingSession, Session, SessionStatus }
