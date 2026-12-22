import type { PastedItem, PastedLink } from "@/components/ai/paste-chip"

const STEPS = ["cart loaded", "price check ok", "charge created", "webhook sent", "webhook answered 504 after 30s", "retry scheduled"]

export const LOG = Array.from({ length: 148 }, (_, index) => {
  const second = String(index % 60).padStart(2, "0")
  const minute = String(12 + Math.floor(index / 60)).padStart(2, "0")
  return `2026-10-14T09:${minute}:${second} checkout ${STEPS[index % STEPS.length]} order=${48210 + Math.floor(index / STEPS.length)}`
}).join("\n")

export const TABLE = ["store,returns,refunded_late", "Porto,84,31", "Lisbon,57,12", "Braga,41,9", "Faro,30,9"].join("\n")

export const ARTICLE = `Notes from the refund interviews. ${"People expect the money back the day the parcel is scanned, not the day a person checks it. ".repeat(30)}`.trim()

export const START: PastedItem[] = [
  { id: "log", kind: "text", text: LOG },
  { id: "doc", kind: "link", url: "https://docs.tidewater.dev/webhooks/retries", status: "ready", title: "Webhook retries and timeouts" },
]

const TITLES: Record<string, string> = { "docs.tidewater.dev": "Webhook retries and timeouts", "status.tidewater.dev": "Tidewater status" }

/** Stands in for the server that reads a page title. */
export function readTitle(link: PastedLink, done: (next: PastedLink) => void) {
  setTimeout(() => {
    const title = TITLES[new URL(link.url).host]
    done(title ? { ...link, status: "ready", title } : { ...link, status: "failed" })
  }, 1100)
}
