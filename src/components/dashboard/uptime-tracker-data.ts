import type { UptimeDay, UptimeService } from "@/components/dashboard/uptime-tracker"

const START = Date.UTC(2026, 8, 16)

/** Ninety days to Dec 14, 2026, all good except the days listed by how long ago they were. */
export function days(trouble: Record<number, Omit<UptimeDay, "date">>, count = 90): UptimeDay[] {
  return Array.from({ length: count }, (_, i) => ({
    date: new Date(START + (90 - count + i) * 86_400_000).toISOString().slice(0, 10),
    ...(trouble[count - 1 - i] ?? { status: "operational" }),
  }))
}

export const SERVICES: UptimeService[] = [
  {
    name: "Chat API",
    days: days({
      6: { status: "partial", downMinutes: 38, incident: { title: "Streaming stopped midway in Europe", href: "#streaming" } },
      19: { status: "slow", incident: { title: "First token took over 6 seconds", href: "#first-token" } },
      20: { status: "slow" },
      47: { status: "outage", downMinutes: 134, incident: { title: "Expired certificate blocked all requests", href: "#certificate" } },
      71: { status: "maintenance" },
    }),
  },
  {
    name: "Agent runs",
    days: days({
      6: { status: "slow" },
      12: { status: "outage", downMinutes: 52, incident: { title: "Queue stopped handing out work", href: "#queue" } },
      13: { status: "partial", downMinutes: 17 },
      55: { status: "slow" },
      71: { status: "maintenance" },
    }),
  },
  {
    name: "Knowledge search",
    days: days({
      33: { status: "slow" },
      62: { status: "partial", downMinutes: 26 },
      71: { status: "maintenance" },
    }),
  },
]

export const NEW_SERVICE: UptimeService[] = [
  { name: "Voice", days: days({ 0: { status: "outage", downMinutes: 41, incident: { title: "Calls drop after 20 seconds" } }, ...Object.fromEntries(Array.from({ length: 78 }, (_, i) => [i + 12, { status: "none" as const }])) }) },
  { name: "Image generation (beta, available in the United States and Canada only)", days: days(Object.fromEntries(Array.from({ length: 90 }, (_, i) => [i, { status: "none" as const }]))) },
]
