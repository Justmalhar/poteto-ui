import type { UptimeService } from "@/components/dashboard/uptime-tracker"
import { days } from "@/components/dashboard/uptime-tracker-data"

/** Mildest first. "weak" means answers arrive on time but score below normal, which an uptime check never sees. */
const HEALTH = ["ok", "none", "maintenance", "weak", "slow", "partial", "outage"] as const
type Health = (typeof HEALTH)[number]

type StatusCell = { state: Health; /** What was measured, such as "0.4 s" or "18% fail". */ detail?: string }
type StatusService = { name: string; description?: string; /** One cell per region, in the order of the regions. */ cells: StatusCell[] }

type IncidentUpdate = { time: string; label: string; text: string }
type IncidentAdvice = { title: string; text: string; /** A line to paste into code or a terminal. */ code?: string }
type StatusIncident = {
  id: string
  title: string
  state: Exclude<Health, "ok" | "none">
  /** Who is affected and who is not, in one or two sentences. */
  impact: string
  started: string
  nextUpdate?: string
  /** Newest first. */
  updates: IncidentUpdate[]
  /** What a customer can do before the fix arrives. */
  advice?: IncidentAdvice[]
}

type PlannedWork = { id: string; title: string; when: string; impact: string }
type PastIncident = { id: string; title: string; date: string; lasted: string; state: StatusIncident["state"]; cause: string; change?: string }

const rank = (state: Health) => HEALTH.indexOf(state)

/** The worst state among the cells. A page with nothing measured is "none", not "ok". */
function worstOf(cells: StatusCell[]): Health {
  if (cells.every((cell) => cell.state === "none")) return "none"
  return cells.reduce<Health>((worst, { state }) => (state !== "none" && rank(state) > rank(worst) ? state : worst), "ok")
}

const REGIONS = ["US East", "Europe", "Asia"]

const s = (seconds: string): StatusCell => ({ state: "ok", detail: `${seconds} s` })

const SERVICES: StatusService[] = [
  { name: "Russet 2", description: "Our largest model", cells: [s("0.5"), { state: "slow", detail: "6.2 s" }, s("0.6")] },
  { name: "Russet 2 mini", description: "Fast replies", cells: [s("0.2"), s("0.3"), s("0.2")] },
  { name: "Russet Vision", description: "Images and scans", cells: [{ state: "weak", detail: "9% weaker" }, { state: "weak", detail: "9% weaker" }, { state: "weak", detail: "8% weaker" }] },
  { name: "Batch jobs", description: "Results within a day", cells: [{ state: "ok", detail: "On time" }, { state: "ok", detail: "On time" }, { state: "none", detail: "Not offered" }] },
  { name: "Dashboard", description: "Keys, usage and billing", cells: [{ state: "ok", detail: "Up" }, { state: "ok", detail: "Up" }, { state: "ok", detail: "Up" }] },
]

const HEALTHY: StatusService[] = SERVICES.map((service) =>
  service.name === "Russet 2" ? { ...service, cells: [s("0.5"), s("0.5"), s("0.6")] } : service.name === "Russet Vision" ? { ...service, cells: [s("0.8"), s("0.9"), s("0.9")] } : service
)

const INCIDENTS: StatusIncident[] = [
  {
    id: "slow-europe",
    title: "Russet 2 starts slowly in Europe",
    state: "slow",
    impact: "Answers take about 6 seconds to begin. Once they start they run at full speed, and nothing is lost. Other regions are not affected.",
    started: "Started 09:12 UTC",
    nextUpdate: "Next update by 10:15 UTC",
    updates: [
      { time: "09:48", label: "Fix going out", text: "We are moving a third of European traffic to spare machines. First words should be under 2 seconds by 10:30." },
      { time: "09:31", label: "Cause found", text: "A cooling fault took one of our two Frankfurt halls offline. The other hall is carrying all requests." },
      { time: "09:16", label: "Looking into it", text: "First words from Russet 2 are arriving late in Europe. We do not know why yet." },
    ],
    advice: [
      { title: "Use another region", text: "Answers from US East begin in half a second. Skip this if your data must stay in Europe.", code: "https://us-east.api.russet.example/v1" },
      { title: "Or use the mini model", text: "Russet 2 mini is not affected and stays in Europe.", code: "russet-2-mini" },
      { title: "Raise your timeout", text: "If you stop waiting before 10 seconds, retries make the line longer." },
    ],
  },
  {
    id: "weak-vision",
    title: "Russet Vision misreads small text",
    state: "weak",
    impact: "Since yesterday's release it scores 9% lower on scans with small print. Photos and charts are read as well as before.",
    started: "Started December 13, 16:00 UTC",
    nextUpdate: "Next update by 14:00 UTC",
    updates: [
      { time: "08:20", label: "Rolling back", text: "The new version resized images too early. We are testing the old step against 4,000 scans before we switch." },
      { time: "07:05", label: "Looking into it", text: "Our hourly quality check fell below its limit. Two customers reported the same thing with invoices." },
    ],
    advice: [{ title: "Pin the last version", text: "It reads small print as before.", code: "russet-vision-2026-11" }],
  },
]

const PLANNED: PlannedWork[] = [{ id: "db", title: "Usage page moves to a new database", when: "Saturday, December 19, 02:00 to 03:00 UTC", impact: "Usage numbers pause for up to an hour. API requests are not affected." }]

const HISTORY: PastIncident[] = [
  { id: "stream", title: "Streaming stopped midway in Europe", date: "December 8", lasted: "38 min", state: "partial", cause: "A proxy update closed connections after 30 seconds. One in five long answers was cut off.", change: "Every proxy change now runs against a two minute answer before it ships." },
  { id: "queue", title: "Batch jobs stopped starting", date: "December 2", lasted: "52 min", state: "outage", cause: "The queue ran out of disk space and stopped handing out work. No job was lost, and all of them finished the same day.", change: "The queue now warns us with a week of space left." },
  { id: "first", title: "First word took over 6 seconds", date: "November 25", lasted: "2 h 10 min", state: "slow", cause: "Traffic doubled in an hour after a customer launch, and new machines took too long to load the model.", change: "We keep more machines ready, and they load in 40 seconds instead of 9 minutes." },
  { id: "cert", title: "Every request failed", date: "October 28", lasted: "2 h 14 min", state: "outage", cause: "A security certificate expired. Our reminder went to someone who had left the company.", change: "Certificates renew by themselves, and three people hear about it if one does not." },
]

const UPTIME: UptimeService[] = [
  {
    name: "Russet 2",
    days: days({
      0: { status: "slow", incident: { title: "Slow to start in Europe" } },
      6: { status: "partial", downMinutes: 38, incident: { title: "Streaming stopped midway" } },
      19: { status: "slow", incident: { title: "First word took over 6 seconds" } },
      47: { status: "outage", downMinutes: 134, incident: { title: "Every request failed" } },
    }),
  },
  { name: "Russet 2 mini", days: days({ 47: { status: "outage", downMinutes: 134, incident: { title: "Every request failed" } } }) },
  { name: "Russet Vision", days: days({ 0: { status: "weak", incident: { title: "Small text misread" } }, 1: { status: "weak", incident: { title: "Small text misread" } }, 47: { status: "outage", downMinutes: 134, incident: { title: "Every request failed" } } }) },
  { name: "Batch jobs", days: days({ 12: { status: "outage", downMinutes: 52, incident: { title: "Jobs stopped starting" } }, 47: { status: "outage", downMinutes: 134, incident: { title: "Every request failed" } }, 71: { status: "maintenance" } }) },
]

export { HEALTHY, HISTORY, INCIDENTS, PLANNED, REGIONS, SERVICES, UPTIME, rank, worstOf }
export type { Health, IncidentAdvice, IncidentUpdate, PastIncident, PlannedWork, StatusCell, StatusIncident, StatusService }
