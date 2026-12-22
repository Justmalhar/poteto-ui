import type { FunnelSegment } from "@/components/dashboard/agent-funnel"

export const CHANNELS: FunnelSegment[] = [
  {
    label: "Chat",
    stages: [
      { name: "Started", count: 8420, drops: [{ reason: "Closed the chat before asking", count: 611, href: "#closed" }, { reason: "Asked for a person first", count: 247, href: "#person-first" }] },
      { name: "Understood", count: 7498, drops: [{ reason: "Question outside what the agent covers", count: 388, href: "#scope" }, { reason: "No matching help article", count: 296, href: "#no-article" }] },
      {
        name: "Tools ran",
        count: 6742,
        drops: [
          { reason: "Order lookup timed out", count: 918, href: "#order-lookup" },
          { reason: "Refund over the agent's limit", count: 402, href: "#refund-limit" },
          { reason: "Customer could not sign in", count: 233, href: "#sign-in" },
        ],
      },
      { name: "Answered", count: 5084, drops: [{ reason: "Asked for a person", count: 327, href: "#person" }, { reason: "Came back within a day", count: 214, href: "#returned" }] },
      { name: "Resolved", count: 4481 },
    ],
  },
  {
    label: "Email",
    stages: [
      { name: "Started", count: 3110, drops: [{ reason: "Automatic reply or spam", count: 702, href: "#spam" }] },
      { name: "Understood", count: 2371, drops: [{ reason: "Several questions in one email", count: 268, href: "#several" }] },
      { name: "Tools ran", count: 2044, drops: [{ reason: "Order lookup timed out", count: 121, href: "#order-lookup" }] },
      { name: "Answered", count: 1893, drops: [{ reason: "Asked for a person", count: 96, href: "#person" }] },
      { name: "Resolved", count: 1702 },
    ],
  },
]

/** A new voice agent whose tool calls all fail, so nothing gets past that stage. */
export const VOICE: FunnelSegment[] = [
  {
    label: "Voice",
    stages: [
      { name: "Call answered", count: 164, drops: [{ reason: "Hung up in the first 10 seconds", count: 31 }] },
      { name: "Caller verified", count: 118, drops: [{ reason: "Booking tool returned an error", count: 118, href: "#booking" }] },
      { name: "Booking made", count: 0 },
      { name: "Confirmation sent", count: 0 },
    ],
  },
]
