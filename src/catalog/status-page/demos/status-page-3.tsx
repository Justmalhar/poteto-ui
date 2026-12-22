"use client"

import { StatusPage } from "@/components/templates/status-page"
import { UPTIME, type StatusCell, type StatusIncident, type StatusService } from "@/components/templates/status-page-data"

const DOWN: StatusCell = { state: "outage", detail: "No answer" }
const SOME: StatusCell = { state: "partial", detail: "41% fail" }

const TODAY = UPTIME.map((service) => ({
  ...service,
  days: [...service.days.slice(0, -1), { ...service.days[service.days.length - 1], status: "outage" as const, downMinutes: 10, incident: { title: "Most requests fail" } }],
}))

const SERVICES: StatusService[] = [
  { name: "Russet 2", cells: [DOWN, SOME, SOME] },
  { name: "Russet 2 mini", cells: [DOWN, SOME, SOME] },
  { name: "Batch jobs", cells: [{ state: "maintenance", detail: "Paused" }, { state: "maintenance", detail: "Paused" }, { state: "none", detail: "Not offered" }] },
  { name: "Dashboard", cells: [{ state: "ok", detail: "Up" }, { state: "ok", detail: "Up" }, { state: "ok", detail: "Up" }] },
]

const INCIDENTS: StatusIncident[] = [
  {
    id: "login",
    title: "Most requests fail",
    state: "outage",
    impact: "Every request to US East is refused, and four in ten fail elsewhere. Your keys are fine, so do not replace them.",
    started: "Started 14:03 UTC",
    nextUpdate: "Next update by 14:20 UTC",
    updates: [
      { time: "14:11", label: "Cause found", text: "The service that checks API keys is out of memory. We are starting a second copy now." },
      { time: "14:05", label: "Looking into it", text: "Requests are being refused with a 401. We are on it, and this is our only priority." },
    ],
    advice: [
      { title: "Keep trying, slowly", text: "Wait 30 seconds between tries. Batch jobs are paused and start again by themselves." },
      { title: "Tell your users", text: "You can link to this page. It runs apart from the API and stays up.", code: "https://status.russet.example" },
    ],
  },
]

export default function StatusPageOutage() {
  return (
    <div className="mx-auto h-[760px] w-full max-w-[390px] overflow-hidden rounded-lg bg-background shadow-ring">
      <StatusPage services={SERVICES} incidents={INCIDENTS} planned={[]} uptime={TODAY} updated="Checked at 14:13 UTC" onSubscribe={() => undefined} />
    </div>
  )
}
