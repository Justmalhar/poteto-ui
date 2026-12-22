import type * as React from "react"
import { LifeBuoyIcon, MessagesSquareIcon, ShieldAlertIcon } from "lucide-react"

type ContactAnswer = { question: string; answer: string; href?: string }

type ContactNeed = {
  id: string
  label: string
  icon?: React.ReactNode
  /** When a person writes back, as in "within one working day". */
  reply: string
  prompt?: string
  /** Asks for the company name too. */
  company?: boolean
  /** Offered under the message, closest match first, before anything is sent. */
  answers?: ContactAnswer[]
}

const CONTACT_NEEDS: ContactNeed[] = [
  {
    id: "sales",
    label: "Sales",
    icon: <MessagesSquareIcon />,
    reply: "within four working hours",
    prompt: "How many people, and what should it help with first?",
    company: true,
  },
  {
    id: "support",
    label: "Support",
    icon: <LifeBuoyIcon />,
    reply: "within one working day",
    prompt: "What did you expect, and what happened instead?",
    answers: [
      { question: "My API key stopped working", answer: "Keys stop when the person who made them leaves the workspace. An admin can make a new one under Settings, then API keys. The old key cannot be brought back.", href: "#keys" },
      { question: "I need an invoice with our VAT number", answer: "Add the number under Settings, then Billing. New invoices carry it at once, and past invoices can be downloaded again with it included.", href: "#invoices" },
      { question: "The agent cannot see a document", answer: "It reads only what the person asking can open. Check that they have access in the source, then press Sync now on the connection.", href: "#sync" },
      { question: "How do I remove someone from the workspace?", answer: "Open Settings, then Members, and choose Remove. Their chats stay with the workspace and their seat is free right away.", href: "#members" },
    ],
  },
  {
    id: "security",
    label: "Security",
    icon: <ShieldAlertIcon />,
    reply: "within two hours, any day",
    prompt: "What did you find, and how can we see it for ourselves?",
  },
]

// Counts the longer words a message shares with an answer. Enough for a short list; pass your own search for a large one.
function rankAnswers(answers: ContactAnswer[], message: string) {
  const words = [...new Set(message.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])]
  const score = ({ question, answer }: ContactAnswer) => {
    const text = `${question} ${answer}`.toLowerCase()
    return words.filter((word) => text.includes(word)).length
  }
  return [...answers].sort((a, b) => score(b) - score(a))
}

export { CONTACT_NEEDS, rankAnswers }
export type { ContactNeed, ContactAnswer }
