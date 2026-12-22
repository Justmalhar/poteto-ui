import * as React from "react"
import type { Schedule, ScheduleOverlap } from "@/components/ai/agent-schedule"
import { DAY, nextRuns, type JobRun, type ScheduleJob } from "@/components/dashboard/schedules-model"

export const ZONE = "Europe/Lisbon"
// The demos live on Wednesday 14 October 2026, 14:20 in Lisbon. Your page passes the time of the request.
export const NOW = Date.UTC(2026, 9, 14, 13, 20)

const WEEKDAYS = { repeat: "weekly", days: ["mon", "tue", "wed", "thu", "fri"], time: "08:30" } satisfies Schedule

type Change = Partial<JobRun> & { back: number }

/** Past runs that fall exactly where the schedule put them. */
function past(schedule: Schedule, timeZone: string, minutes: number, { until = NOW, changes = [] as Change[], note = "" } = {}): JobRun[] {
  return nextRuns(schedule, { after: until - 40 * DAY, timeZone, count: Infinity, until })
    .reverse()
    .slice(0, 20)
    .map((at, i) => ({ id: String(at), at, status: "done", minutes: Math.max(1, Math.round(minutes * (1 + 0.35 * Math.sin(i * 1.7)))), note, ...changes.find((change) => change.back === i) }))
}

const job = (id: string, title: string, agent: string, schedule: Schedule, costPerRun: number, rest: Partial<ScheduleJob> = {}): ScheduleJob => ({ id, title, agent, schedule, costPerRun, timeZone: ZONE, overlap: "skip", ...rest })

const PRICES: Schedule = { repeat: "hourly", every: 4 }
const LEDGER: Schedule = { repeat: "daily", time: "02:00" }
const RENEWALS: Schedule = { ...WEEKDAYS, time: "09:00" }
const DOCS: Schedule = { repeat: "daily", time: "09:00" }
const INVOICES: Schedule = { repeat: "daily", time: "16:00" }
const PIPELINE: Schedule = { repeat: "weekly", days: ["mon", "thu"], time: "09:00" }

export const JOBS: ScheduleJob[] = [
  job("docs", "Find stale help pages", "Docs agent", DOCS, 0.31, {
    missed: [Date.UTC(2026, 9, 13, 8), Date.UTC(2026, 9, 14, 8)],
    runs: past(DOCS, ZONE, 9, { until: Date.UTC(2026, 9, 12, 12), note: "Checked 214 pages", changes: [{ back: 0, note: "3 of 214 pages are out of date" }, { back: 6, status: "failed", minutes: 2, note: "The help center did not answer" }] }),
  }),
  job("invoices", "Chase unpaid invoices", "Billing agent", INVOICES, 0.18, {
    status: "stopped",
    reason: "Paused after 3 failures in a row. The accounting login expired on 11 October. Sign in again, then run it once to test.",
    runs: past(INVOICES, ZONE, 6, { note: "Reminders sent", changes: [0, 1, 2].map((back) => ({ back, status: "failed", minutes: 1, note: "The accounting login expired" })) }),
  }),
  job("prices", "Check competitor prices", "Research agent", PRICES, 0.09, {
    runs: past(PRICES, ZONE, 4, { note: "No change", changes: [{ back: 0, note: "Harbor dropped its Team plan to $18" }, { back: 7, status: "skipped", minutes: undefined, note: "The run before it was still going" }] }),
  }),
  job("inbox", "Sort new support tickets", "Triage agent", WEEKDAYS, 0.12, {
    runs: past(WEEKDAYS, ZONE, 11, { note: "New tickets sorted", changes: [{ back: 0, note: "11 new tickets, 2 marked urgent" }, { back: 1, note: "7 new tickets" }] }),
  }),
  job("ledger", "Match payments to the ledger", "Billing agent", LEDGER, 0.44, {
    overlap: "wait",
    runs: past(LEDGER, ZONE, 24, { note: "All payments matched", changes: [{ back: 0, note: "412 payments matched, 1 needs a person" }] }),
  }),
  job("renewals", "Prepare renewal calls", "Sales agent", RENEWALS, 0.4, {
    timeZone: "America/New_York",
    runs: past(RENEWALS, "America/New_York", 14, { note: "Call notes ready", changes: [{ back: 0, note: "Notes ready for 4 calls" }] }),
  }),
  job("pipeline", "Write the pipeline report", "Sales agent", PIPELINE, 0.85, {
    runs: past(PIPELINE, ZONE, 17, { note: "Sent to 6 people" }),
  }),
  job("close", "Close the month", "Billing agent", { repeat: "monthly", day: 31, time: "18:00" }, 2.6, {
    runs: [{ id: "sep", at: Date.UTC(2026, 8, 30, 17), status: "done", minutes: 52, note: "September closed, 2 notes for Ines" }],
  }),
  job("blog", "Turn releases into posts", "Docs agent", { repeat: "weekly", days: ["fri"], time: "15:00" }, 0.6, { status: "paused" }),
]

const MONDAYS: Schedule = { repeat: "weekly", days: ["mon"], time: "09:00" }

export const ABROAD: ScheduleJob[] = [
  job("abroad", "Prepare the Boston call", "Sales agent", MONDAYS, 0.4, { timeZone: "America/New_York", runs: past(MONDAYS, "America/New_York", 14, { note: "Call notes ready" }) }),
  ...JOBS.filter((one) => one.id === "pipeline" || one.id === "close"),
]

const AGENTS = ["Billing agent", "Docs agent", "Research agent", "Sales agent", "Triage agent"]
const TASKS = ["Read reviews", "Check uptime notes", "Refresh the forecast", "Tag new leads", "Compare contracts", "Collect feedback", "Clean the contact list", "Summarize calls"]
const TEAMS = ["Lisbon", "Porto", "Madrid", "Paris", "Berlin", "Oslo", "Dublin", "Milan", "Vienna", "Prague", "Athens", "Zurich", "Ghent", "Turin", "Lyon", "Cork", "Bern", "Graz", "Basel", "Nice", "Bilbao", "Malaga", "Leeds", "York", "Bath"]

export const MANY: ScheduleJob[] = TEAMS.flatMap((team, t) =>
  TASKS.map((task, k) => {
    const i = t * TASKS.length + k
    const time = `${String(6 + ((i * 5) % 14)).padStart(2, "0")}:${["00", "15", "30", "45"][(i * 3) % 4]}`
    const schedule: Schedule = i % 9 === 0 ? { repeat: "hourly", every: 6 } : i % 4 === 0 ? { repeat: "daily", time } : { repeat: "weekly", days: ["mon", "tue", "wed", "thu", "fri"], time }
    return job(`many-${i}`, `${task} for ${team}`, AGENTS[i % 5], schedule, 0.1, {
      status: i % 31 === 7 ? "paused" : "active",
      runs: past(schedule, ZONE, 5 + (i % 9), { note: "Finished", changes: i % 67 === 12 ? [{ back: 0, status: "failed", minutes: 1, note: "The source did not answer" }] : [] }).slice(0, 8),
    })
  })
)

/** Stands in for your backend: saves changes and finishes a run after a moment. */
export function useSchedules(initial: ScheduleJob[]) {
  const [jobs, setJobs] = React.useState(initial)
  const update = (id: string, change: (job: ScheduleJob) => Partial<ScheduleJob>) => setJobs((all) => all.map((one) => (one.id === id ? { ...one, ...change(one) } : one)))
  const start = (id: string) => {
    const run: JobRun = { id: `now-${id}`, at: NOW, status: "running" }
    update(id, (one) => ({ missed: undefined, runs: [run, ...(one.runs ?? []).filter((old) => old.id !== run.id)] }))
    setTimeout(() => update(id, (one) => ({
      status: one.status === "stopped" ? "active" : one.status,
      runs: one.runs?.map((old) => (old.id === run.id ? { ...old, status: "done", minutes: 3, note: "Finished without trouble" } : old)),
    })), 2200)
  }
  return {
    jobs,
    now: NOW,
    timeZone: ZONE,
    onSave: (id: string, schedule: Schedule, overlap: ScheduleOverlap) => update(id, () => ({ schedule, overlap })),
    onActiveChange: (id: string, active: boolean) => update(id, () => ({ status: active ? "active" : "paused" })),
    onRunNow: start,
    onMissed: (id: string, choice: "run" | "leave") => (choice === "run" ? start(id) : update(id, () => ({ missed: undefined }))),
  }
}
