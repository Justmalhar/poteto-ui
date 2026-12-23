import type { HandoffPerson, HandoffState, HandoffSummary } from "@/components/ai/human-handoff"
import type { Source } from "@/components/ai/sources"

/**
 * assistant: the assistant is answering. waiting: the customer asked for a person. joining: your claim is being stored.
 * mine: you have it. taken: a colleague has it. returned: a person gave it back to the assistant.
 */
export type CaseState = "assistant" | "waiting" | "joining" | "mine" | "taken" | "returned" | "solved"

export type CaseMessage = {
  id: string
  from: "customer" | "assistant" | "staff" | "event"
  /** Who wrote it, for a person on your side. */
  name?: string
  text: string
  /** Already formatted, such as "10:42". */
  when?: string
  sources?: Source[]
  /** sending until the server has it. A failed message stays with a way to send it again. */
  status?: "sending" | "failed"
}

export type ReplyDraft = {
  status: "writing" | "ready" | "failed"
  text?: string
  sources?: Source[]
  /** What the assistant is not sure of, so a person checks it before it goes out. */
  check?: string
}

export type SupportCase = {
  id: string
  customer: HandoffPerson
  subject: string
  state: CaseState
  /** The colleague who has it. */
  owner?: HandoffPerson
  /** The note that went back with it. */
  note?: string
  /** How long the customer has waited, such as "6 min". */
  wait?: string
  /** The wait is past your target. */
  late?: boolean
  /** Why the assistant handed over. */
  reason: string
  summary: HandoffSummary
  tried: string[]
  /** What the assistant already told the customer would happen. */
  promised?: string[]
  facts?: { label: string; value: string }[]
  messages: CaseMessage[]
  /** The customer is writing now. */
  typing?: boolean
  draft?: ReplyDraft
}

/** The state both ends of the handoff card read. */
export function handoffOf(item: SupportCase, me: HandoffPerson): HandoffState | null {
  switch (item.state) {
    case "waiting":
      return { type: "waiting", position: 1, wait: item.wait }
    case "joining":
      return { type: "joining", person: me }
    case "mine":
      return { type: "active", person: me }
    case "returned":
      return { type: "returned", person: me, note: item.note }
    default:
      return null
  }
}

export const firstName = (person: HandoffPerson) => person.name.split(/\s+/)[0]
export const initialsOf = (person: HandoffPerson) =>
  person.name
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase()
