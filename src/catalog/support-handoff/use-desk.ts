"use client"

import * as React from "react"
import type { CaseMessage, ReplyDraft, SupportCase } from "@/components/templates/support-handoff-data"

export const ME = { name: "Noor Haddad", role: "Support lead" }

const POLICY = { url: "https://help.harbor.example/damaged-items", title: "Damaged items", description: "Refund in full when a photo shows the damage. No return needed under $200." }
const ORDER = { url: "https://admin.harbor.example/orders/HS-20881", title: "Order HS-20881", description: "Olive wood knife block, $146.00, delivered June 24" }
const TAX = { url: "https://help.harbor.example/invoices", title: "Change an invoice", description: "A corrected invoice keeps its number and gets a new date." }

const ELENA_DRAFT: ReplyDraft = {
  status: "ready",
  text: "Hi Elena, I am sorry the block arrived cracked. I have approved a full refund of $146.00 to the card ending 4417. You will see it in 3 to 5 working days, and you can keep or recycle the block.",
  sources: [POLICY, ORDER],
  check: "It says the refund is approved. Approve it on the order first.",
}

const elena: SupportCase = {
  id: "elena",
  customer: { name: "Elena Marsh", role: "Customer since 2023" },
  subject: "Knife block arrived cracked",
  state: "mine",
  reason: "She wants a refund of $146. The assistant can approve up to $100.",
  summary: { text: "Elena's olive wood knife block arrived with a crack through the base. She sent a photo and wants her money back, not a new one. It was a gift and the birthday has passed." },
  tried: ["Checked the photo and the order. The damage is clear.", "Offered a new block. She said no.", "Offered $25 credit. She said no."],
  promised: ["An answer today", "She does not have to send it back"],
  facts: [
    { label: "Order", value: "HS-20881" },
    { label: "Paid", value: "$146.00" },
    { label: "Delivered", value: "June 24" },
    { label: "Orders so far", value: "9" },
  ],
  messages: [
    { id: "1", from: "customer", text: "The knife block I ordered came with a big crack in the base. Photo attached.", when: "10:31" },
    { id: "2", from: "assistant", text: "I am sorry about that, Elena. I can see the crack in your photo. Would you like a new one? It would reach you by Friday.", when: "10:31", sources: [POLICY] },
    { id: "3", from: "customer", text: "No, it was a birthday gift and the birthday was Sunday. I just want my money back.", when: "10:33" },
    { id: "4", from: "assistant", text: "That makes sense. A refund of this size needs a person, so I am getting one now. You will have an answer today, and you do not have to send it back.", when: "10:33" },
    { id: "5", from: "event", text: "Noor took over", when: "10:39" },
    { id: "6", from: "customer", text: "Hi Noor. Do you need anything else from me?", when: "10:40" },
  ],
  draft: ELENA_DRAFT,
}

const jonas: SupportCase = {
  id: "jonas",
  customer: { name: "Jonas Weber", role: "Weber Catering" },
  subject: "Wrong tax number on an invoice",
  state: "waiting",
  wait: "6 min",
  late: true,
  reason: "Only a person can change an invoice that has been paid.",
  summary: { text: "Invoice 4471 shows the old tax number of Weber Catering. Jonas needs a corrected copy before his accountant closes the month tomorrow.", corrected: true },
  tried: ["Found invoice 4471 and the new tax number in his account.", "Sent him the original PDF again, which did not help."],
  promised: ["A corrected copy before tomorrow"],
  facts: [
    { label: "Invoice", value: "4471" },
    { label: "Paid", value: "$1,284.50" },
    { label: "Plan", value: "Trade account" },
  ],
  messages: [
    { id: "1", from: "customer", text: "Hello, invoice 4471 has our old tax number on it. Can you fix it?", when: "10:29" },
    { id: "2", from: "assistant", text: "Here is invoice 4471 again. Is this the one you mean?", when: "10:29" },
    { id: "3", from: "customer", text: "Yes, but the number is still the old one. My accountant closes the month tomorrow.", when: "10:32" },
    { id: "4", from: "assistant", text: "You are right, sorry. I cannot change an invoice that is already paid, so I am asking a person to do it today.", when: "10:33" },
    { id: "5", from: "event", text: "Jonas asked for a person", when: "10:33" },
  ],
}

const amara: SupportCase = {
  id: "amara",
  customer: { name: "Amara Obi", role: "Customer since 2025" },
  subject: "Change the delivery address",
  state: "waiting",
  wait: "1 min",
  reason: "The parcel has left the warehouse. The assistant can only change an address before that.",
  summary: { text: "Amara moved last week and her stock pot is on its way to the old flat. She can pick it up from a depot if that is quicker." },
  tried: ["Tried to change the address. The carrier said no.", "Found a depot near her that is open until 20:00."],
  facts: [
    { label: "Order", value: "HS-20902" },
    { label: "Due", value: "Tomorrow" },
  ],
  messages: [
    { id: "1", from: "customer", text: "I moved! Can you send my order to the new address?", when: "10:36" },
    { id: "2", from: "assistant", text: "It has already left our warehouse, so I am asking a person to talk to the carrier.", when: "10:38" },
    { id: "3", from: "event", text: "Amara asked for a person", when: "10:38" },
  ],
}

const taken: SupportCase = {
  id: "sam",
  customer: { name: "Sam Whitlock", role: "Customer since 2021" },
  subject: "Charged twice",
  state: "taken",
  owner: { name: "Tom Okafor" },
  reason: "Two charges for one order.",
  summary: { text: "Sam sees two charges of $58.20 for one order. The second one is a hold that drops off in two days." },
  tried: ["Compared both charges with the order."],
  messages: [
    { id: "1", from: "customer", text: "Why was I charged twice for the same pan?", when: "10:12" },
    { id: "2", from: "event", text: "Tom took over", when: "10:15" },
    { id: "3", from: "staff", name: "Tom", text: "Hi Sam, I am looking at both charges with the bank now.", when: "10:16" },
  ],
  typing: true,
}

const returned: SupportCase = {
  id: "ines",
  customer: { name: "Ines Costa", role: "Customer since 2024" },
  subject: "Which oil for a carbon steel pan",
  state: "returned",
  note: "Refund is done. Help her pick a new oil.",
  reason: "She asked for a refund on an open bottle.",
  summary: { text: "Ines got a refund for a bottle that leaked. She now wants a better oil for her carbon steel pan." },
  tried: [],
  messages: [
    { id: "1", from: "staff", name: "You", text: "Your refund is done, Ines. The assistant can help you pick a new oil.", when: "09:58" },
    { id: "2", from: "event", text: "Noor handed back", when: "09:58" },
    { id: "3", from: "assistant", text: "For carbon steel, grapeseed oil works well. It takes heat and has little taste. Shall I add a 500 ml bottle to your basket?", when: "09:59" },
  ],
}

export const CASES = [elena, jonas, amara, taken, returned]
export const FRESH = [jonas, amara, taken, returned]
export const TROUBLE: SupportCase[] = [
  {
    ...elena,
    draft: { status: "failed" },
    messages: [...elena.messages, { id: "7", from: "staff", text: "No, the photo is all I need. One moment.", when: "10:41", status: "failed" }],
  },
  taken,
  returned,
  jonas,
]

const DRAFTS: Record<string, ReplyDraft> = {
  elena: ELENA_DRAFT,
  jonas: { status: "ready", text: "Hi Jonas, I have corrected the tax number on invoice 4471. The new copy keeps the same number and is dated today. It is on its way to your billing address now.", sources: [TAX], check: "Correct the invoice before you send this." },
  amara: { status: "ready", text: "Hi Amara, the carrier can hold your stock pot at the depot on Mill Road from tomorrow at noon. It is open until 20:00. Shall I set that up?" },
}
const SECOND = "Hi, this is Noor. I have read the whole chat, so you do not have to explain it again. Give me a minute and I will sort it out."

/** Stands in for your server. The person at the desk is the only one who decides what goes out. */
export function useDesk(initial: SupportCase[]) {
  const [cases, setCases] = React.useState(initial)
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const next = React.useRef(100)
  const turns = React.useRef(new Map<string, number>())
  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach(clearTimeout)
  }, [])

  const later = (key: string, ms: number, run: () => void) => {
    clearTimeout(timers.current.get(key))
    timers.current.set(key, setTimeout(run, ms))
  }
  const patch = (id: string, change: (item: SupportCase) => Partial<SupportCase>) => setCases((all) => all.map((item) => (item.id === id ? { ...item, ...change(item) } : item)))
  const line = (message: Omit<CaseMessage, "id">): CaseMessage => ({ id: `m${next.current++}`, ...message })
  const draft = (id: string, text?: string) => {
    patch(id, () => ({ draft: { status: "writing" } }))
    later(`draft-${id}`, 1300, () => patch(id, () => ({ draft: text ? { status: "ready", text } : (DRAFTS[id] ?? { status: "ready", text: SECOND }) })))
  }
  const deliver = (id: string, message: string) => {
    later(message, 700, () => {
      patch(id, (item) => ({ messages: item.messages.map((entry) => (entry.id === message ? { ...entry, status: undefined } : entry)) }))
      const turn = (turns.current.get(id) ?? 0) + 1
      turns.current.set(id, turn)
      if (turn > 1) return
      later(`typing-${id}`, 900, () => patch(id, () => ({ typing: true })))
      later(`answer-${id}`, 2900, () => {
        const thanks = line({ from: "customer", text: "Great, thank you for sorting that out.", when: "10:43" })
        patch(id, (item) => ({ typing: false, messages: [...item.messages, thanks] }))
      })
    })
  }

  return {
    cases,
    me: ME,
    target: "5 min",
    onTake: (id: string) => {
      patch(id, () => ({ state: "joining" }))
      later(id, 1100, () => {
        const event = line({ from: "event", text: "Noor took over", when: "10:40" })
        patch(id, (item) => ({ state: "mine", owner: undefined, note: undefined, wait: undefined, typing: false, messages: [...item.messages, event] }))
        draft(id)
      })
    },
    onReturn: (id: string, note: string) => {
      const event = line({ from: "event", text: "Noor handed back", when: "10:44" })
      patch(id, (item) => ({ state: "returned", note: note || undefined, draft: undefined, messages: [...item.messages, event] }))
      later(id, 1500, () => patch(id, () => ({ typing: false })))
      const hello = line({ from: "assistant", text: "Noor told me where things stand. I am here if anything else comes up.", when: "10:44" })
      later(`hello-${id}`, 1600, () => patch(id, (item) => ({ messages: [...item.messages, hello] })))
    },
    onSend: (id: string, text: string) => {
      const message = line({ from: "staff", text, when: "10:41", status: "sending" })
      patch(id, (item) => ({ draft: undefined, messages: [...item.messages, message] }))
      deliver(id, message.id)
    },
    onRetrySend: (id: string, message: string) => {
      patch(id, (item) => ({ messages: item.messages.map((entry) => (entry.id === message ? { ...entry, status: "sending" as const } : entry)) }))
      deliver(id, message)
    },
    onDraft: (id: string) => {
      const item = cases.find((entry) => entry.id === id)
      draft(id, item?.draft?.status === "ready" && item.draft.text !== SECOND ? SECOND : undefined)
    },
    onDismissDraft: (id: string) => patch(id, () => ({ draft: undefined })),
    onSolve: (id: string) => {
      const event = line({ from: "event", text: "Noor marked it solved", when: "10:45" })
      patch(id, (item) => ({ state: "solved", draft: undefined, typing: false, messages: [...item.messages, event] }))
    },
    onReopen: (id: string) => patch(id, () => ({ state: "mine" })),
  }
}
