import * as React from "react"
import { BookOpenIcon, CheckIcon, ReceiptTextIcon, UsersIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SessionStep } from "@/components/dashboard/session-replay"

// A made up billing app, drawn at 800 by 450.
function Ledgerly({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="flex h-[450px] w-[800px] bg-card text-foreground">
      <div className="flex w-44 shrink-0 flex-col gap-1 bg-[color-mix(in_srgb,var(--pt-signal)_9%,var(--card))] p-4 text-label font-medium">
        <span className="mb-4 flex items-center gap-2 px-2 text-title">
          <span className="grid size-6 place-items-center rounded-xs bg-signal text-meta text-primary-foreground">L</span>
          Ledgerly
        </span>
        <span className="flex items-center gap-2.5 rounded-sm bg-card px-2.5 py-2"><ReceiptTextIcon className="size-4 text-signal" />Orders</span>
        <span className="flex items-center gap-2.5 px-2.5 py-2 text-ink-3"><UsersIcon className="size-4" />Customers</span>
        <span className="flex items-center gap-2.5 px-2.5 py-2 text-ink-3"><BookOpenIcon className="size-4" />Policies</span>
      </div>
      <div className="min-w-0 flex-1 px-8 py-7">
        <p className="text-heading font-medium">{title}</p>
        <p className="mt-0.5 mb-5 text-label text-ink-3">{note}</p>
        {children}
      </div>
    </div>
  )
}

const ORDERS = [
  ["4473", "Tomás Iglesias", "Trail shoes", "$132.00"],
  ["4472", "Wen Li Zhao", "Rain shell", "$188.50"],
  ["4471", "Dana Whitlock", "Alpine tent", "$498.00"],
  ["4470", "Joss Perrin", "Camp stove", "$74.00"],
  ["4469", "Ama Boateng", "Down quilt", "$264.00"],
]

function OrdersPage() {
  return (
    <Ledgerly title="Orders" note="Week of 9 March">
      <div className="flex flex-col gap-1.5">
        {ORDERS.map(([id, name, item, total]) => (
          <div key={id} className={cn("grid h-[52px] grid-cols-[4rem_1fr_1fr_5rem] items-center rounded-sm px-4 text-label", id === "4471" ? "bg-[color-mix(in_srgb,var(--pt-signal)_10%,var(--card))]" : "bg-wash-faint")}>
            <span className="text-ink-3 tabular-nums">{id}</span>
            <span className="font-medium">{name}</span>
            <span className="text-ink-3">{item}</span>
            <span className="text-end font-medium tabular-nums">{total}</span>
          </div>
        ))}
      </div>
    </Ledgerly>
  )
}

function ChargesPage({ refunded }: { refunded?: boolean }) {
  return (
    <Ledgerly title="Order 4471" note="Dana Whitlock, Alpine tent">
      <div className="flex flex-col gap-2">
        {[["ch_61A", "10:02:14"], ["ch_61B", "10:02:51"]].map(([id, at], i) => {
          const back = refunded && i === 1
          return (
            <div key={id} className="flex h-[72px] items-center gap-4 rounded-md px-5 shadow-ring">
              <span className={cn("grid size-9 place-items-center rounded-full", back ? "bg-ok text-white" : "bg-wash text-ink-3")}>
                {back ? <CheckIcon className="size-4" /> : <ReceiptTextIcon className="size-4" />}
              </span>
              <span className="flex-1 text-label">
                <span className="block font-medium">Visa ending 0119</span>
                <span className="text-ink-3 tabular-nums">{id}, 11 March {at}</span>
              </span>
              <span className={cn("text-title font-medium tabular-nums", back && "text-ink-3 line-through")}>$249.00</span>
              <span className={cn("grid h-9 w-24 place-items-center rounded-sm text-label font-medium", back ? "text-ink-3" : "bg-signal text-primary-foreground")}>{back ? "Refunded" : "Refund"}</span>
            </div>
          )
        })}
      </div>
      <p className="mt-5 rounded-sm bg-wash px-4 py-3 text-label text-ink-3">{refunded ? "$249.00 goes back to the card in 3 to 5 days." : "Two charges of the same amount, 37 seconds apart."}</p>
    </Ledgerly>
  )
}

// Priced at $3 per million tokens read and $15 per million written.
export const priced = (read: number, written: number) => ({ tokens: read + written, cost: (read * 3 + written * 15) / 1_000_000 })

export const REFUND_SESSION: SessionStep[] = [
  { id: "ask", kind: "message", label: "Refund request", person: "Dana Whitlock", start: 0, duration: 3, text: "I was charged twice for order 4471. Please refund one of them." },
  { id: "plan", kind: "model", label: "Plan the lookup", start: 3, duration: 5, text: "Two charges on one order. I will find the order, compare both charges, then refund the second one if they match.", ...priced(2100, 160) },
  { id: "find", kind: "tool", label: "find_order", start: 8, duration: 3, input: '{ "order": "4471" }', output: '{ "customer": "Dana Whitlock", "charges": ["ch_61A", "ch_61B"] }' },
  { id: "orders", kind: "screen", label: "Open the order", start: 11, duration: 6, view: <OrdersPage />, at: { x: 330, y: 244 } },
  { id: "charges", kind: "screen", label: "Compare both charges", start: 17, duration: 7, view: <ChargesPage />, at: { x: 330, y: 224 } },
  { id: "policy", kind: "model", label: "Read the refund policy", start: 24, duration: 14, text: "The policy allows a full refund when two charges match and are less than an hour apart. These are 37 seconds apart, so ch_61B can go back.", ...priced(41_200, 620) },
  { id: "refuse", kind: "tool", label: "create_refund", start: 38, duration: 4, status: "failed", input: '{ "charge": "ch_61B", "amount": 249.00 }', error: "Refunds over $200.00 need a person to approve them." },
  { id: "request", kind: "model", label: "Ask for approval", start: 42, duration: 5, text: "The refund is over my limit. I will ask Priya and include both charges.", ...priced(3400, 140) },
  { id: "approve", kind: "approval", label: "Refund $249.00 to Dana Whitlock", person: "Priya Shah", start: 47, duration: 372, output: "Approved by Priya Shah. Both charges match the bank feed." },
  { id: "signin", kind: "screen", label: "Sign in as an approver", start: 419, duration: 18, private: true, view: null },
  { id: "refund", kind: "tool", label: "create_refund", start: 437, duration: 5, input: '{ "charge": "ch_61B", "amount": 249.00, "approved_by": "priya" }', output: '{ "refund": "re_90C", "status": "succeeded" }' },
  { id: "check", kind: "screen", label: "Check the refund", start: 442, duration: 7, view: <ChargesPage refunded />, at: { x: 700, y: 214 } },
  { id: "reply", kind: "message", label: "Reply to Dana", start: 449, duration: 8, text: "You were right, the second charge was a mistake. I have refunded $249.00 to your Visa ending 0119. It takes 3 to 5 days to arrive.", ...priced(4800, 210) },
]
