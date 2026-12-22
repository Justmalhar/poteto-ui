"use client"

import { RotateCcwIcon, StarIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { OrderStatus, type OrderData } from "@/components/generative/order-status"

const order: OrderData = {
  orderId: "#47790",
  merchant: "Lumen Audio",
  status: "delivered",
  eta: "Monday, Dec 14",
  carrier: "FedEx",
  trackingNumber: "7712 4490 3021",
  timeline: { placed: "Dec 9", packed: "Dec 10", shipped: "Dec 11", delivered: "Dec 14" },
  items: [{ name: "Studio monitor headphones", variant: "Black", quantity: 1, price: 249, swatch: "color-mix(in srgb, black 82%, white)" }],
}

export default function OrderStatusDelivered() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">The headphones were delivered last Monday, so you are still inside the 30 day return window.</p>
      <OrderStatus
        data={order}
        state="stale"
        updated="Updated 2h ago"
        actions={
          <>
            <AnswerCardAction variant="default">
              <RotateCcwIcon data-icon="inline-start" aria-hidden />
              Start a return
            </AnswerCardAction>
            <AnswerCardAction>
              <StarIcon data-icon="inline-start" aria-hidden />
              Review
            </AnswerCardAction>
          </>
        }
      />
    </div>
  )
}
