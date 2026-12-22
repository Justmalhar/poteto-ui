"use client"

import { HeadsetIcon, TruckIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { OrderStatus, type OrderData } from "@/components/generative/order-status"

const order: OrderData = {
  orderId: "#48213",
  merchant: "Field Supply Co.",
  status: "shipped",
  eta: "Thursday, Dec 24",
  carrier: "UPS",
  trackingNumber: "1Z 999 AA1 0123",
  timeline: { placed: "Dec 18", packed: "Dec 19", shipped: "Dec 20" },
  items: [
    { name: "Merino crew sweater", variant: "Oat, M", quantity: 1, price: 128, swatch: "color-mix(in srgb, var(--chart-4) 24%, white)" },
    { name: "Wool hiking socks", variant: "Charcoal", quantity: 2, price: 24, swatch: "color-mix(in srgb, black 66%, white)" },
  ],
}

export default function OrderStatusShipped() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Your order shipped yesterday and should arrive on Christmas Eve.</p>
      <OrderStatus
        data={order}
        actions={
          <>
            <AnswerCardAction variant="default">
              <TruckIcon data-icon="inline-start" aria-hidden />
              Track package
            </AnswerCardAction>
            <AnswerCardAction>
              <HeadsetIcon data-icon="inline-start" aria-hidden />
              Contact support
            </AnswerCardAction>
          </>
        }
      />
    </div>
  )
}
