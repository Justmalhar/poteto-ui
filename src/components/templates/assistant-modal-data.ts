import { doneTurn, type ChatTurn, type Reply } from "@/components/templates/assistant-modal-chat"

const AGENT = { name: "Mira", team: "Northwind support", initials: "M" }

const GREETING = "Hi Sam, I'm Mira from Northwind support. I can look up invoices, change your plan or explain a charge. What can I help with?"

const QUICK_REPLIES = ["Why was I charged twice?", "Change my plan", "Download my last invoice", "Talk to a person"]

const REPLIES: { keywords: RegExp; text: string }[] = [
  {
    keywords: /twice|double|charge|refund/i,
    text: "I checked your account. On **2 Dec** we charged **$184.00** for invoice INV-2048, and a second **$184.00** authorization appeared when your card was updated the same day.\n\nThe second one is a hold, not a charge. Your bank releases it within **3 to 5 business days**, and it never settles. If it is still there on 9 Dec, reply here and I will open a refund with billing.",
  },
  {
    keywords: /plan|upgrade|downgrade|seat/i,
    text: "You are on **Team** with 12 of 15 seats in use, billed monthly at $184.00.\n\n- **Business** adds SSO and audit logs for $29 per seat.\n- **Annual Team** keeps your features and saves 16%, about $353 a year.\n\nChanges apply at your next renewal on 2 Jan, so nothing is charged today. Want me to switch you to annual billing?",
  },
  {
    keywords: /invoice|receipt|download|pdf/i,
    text: "Your last invoice is **INV-2048**, issued 2 Dec for $184.00 and paid with the Visa ending 4242.\n\nYou can download it from the Invoices table behind this window, or I can email the PDF to sam@northwind.dev. Should I send it?",
  },
  {
    keywords: /person|human|agent|call/i,
    text: "Of course. I have passed this thread to the billing team with your account details, so you will not need to repeat anything.\n\nThe current wait is about **6 minutes**. You can close this window; the reply will land here and in your inbox.",
  },
]

const FALLBACK =
  "Thanks, I have noted that. I can help with billing, plans, seats and invoices right here. For anything about a deployment, the status page at status.northwind.dev has live updates, and I can open a ticket with engineering if you need one."

function supportReply(prompt: string): Reply<never> {
  return { text: REPLIES.find((reply) => reply.keywords.test(prompt))?.text ?? FALLBACK }
}

const greetingTurns = (): ChatTurn[] => [doneTurn("greeting", "assistant", GREETING)]

type PastConversation = {
  id: string
  title: string
  preview: string
  date: string
  status: "Resolved" | "Open"
  turns: ChatTurn[]
}

const PAST: PastConversation[] = [
  {
    id: "c1",
    title: "Seat limit on the Team plan",
    preview: "You can add up to 15 seats before you need Business.",
    date: "28 Nov",
    status: "Resolved",
    turns: [
      doneTurn("c1-1", "user", "How many seats can we have on Team?"),
      doneTurn("c1-2", "assistant", "You can add up to **15 seats** on Team. After that, Business lifts the limit and adds SSO. You are at 12 today."),
    ],
  },
  {
    id: "c2",
    title: "VAT number on invoices",
    preview: "Added GB 123 4567 89 to your billing profile.",
    date: "14 Nov",
    status: "Resolved",
    turns: [
      doneTurn("c2-1", "user", "Can you add our VAT number to future invoices? It's GB 123 4567 89."),
      doneTurn("c2-2", "assistant", "Done. **GB 123 4567 89** is on your billing profile and will appear on every invoice from INV-2048 onwards."),
    ],
  },
  {
    id: "c3",
    title: "Failed payment retry",
    preview: "Billing will retry the card ending 4242 on Friday.",
    date: "3 Oct",
    status: "Open",
    turns: [
      doneTurn("c3-1", "user", "Our payment failed this morning, what happens now?"),
      doneTurn("c3-2", "assistant", "No service is affected. Billing retries the card ending 4242 automatically on **Friday**. Updating the card before then retries it straight away."),
    ],
  },
]

export { AGENT, QUICK_REPLIES, PAST, supportReply, greetingTurns }
export type { PastConversation }
