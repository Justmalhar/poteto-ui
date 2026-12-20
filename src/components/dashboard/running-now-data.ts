import type { BackgroundTask } from "@/components/dashboard/running-now"

export const BACKGROUND_TASKS: BackgroundTask[] = [
  { id: "b1", title: "Index the pricing docs", agent: "Knowledge agent", status: "running", progress: 0.62, elapsed: 94 },
  { id: "b2", title: "Patch billing tests", agent: "Coding agent", status: "running", progress: 0.18, elapsed: 212 },
  { id: "b3", title: "Summarise 41 tickets", agent: "Triage agent", status: "paused", progress: 0.4, elapsed: 61 },
  { id: "b4", title: "Crawl competitor changelog", agent: "Research agent", status: "running", elapsed: 33 },
]

export const FINISHED_TASKS: BackgroundTask[] = [
  { id: "f1", title: "Index the pricing docs", agent: "Knowledge agent", status: "done", progress: 1, elapsed: 151 },
  { id: "f2", title: "Patch billing tests", agent: "Coding agent", status: "failed", progress: 0.7, elapsed: 388 },
]
