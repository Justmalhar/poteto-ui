"use client"

import * as React from "react"
import { CheckoutCard, type CheckoutStatus } from "@/components/generative/checkout-card"
import { coffeeOrder, savedCards } from "@/components/generative/checkout-card-data"

const order = {
  ...coffeeOrder,
  id: "quote_7f22",
  charges: [
    { label: "Delivery", amount: 5.5 },
    { label: "First order, 10% off", amount: -9.95 },
    { label: "Sales tax", amount: 7.39 },
  ],
  total: 102.44,
}

export default function CheckoutCardPriceMoved() {
  const [status, setStatus] = React.useState<CheckoutStatus>({ type: "ready" })
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-3 @md:p-5">
      <CheckoutCard
        order={order}
        seenTotal={96.94}
        status={status}
        methods={savedCards.slice(0, 1)}
        onPay={() => setStatus({ type: "paid", receipt: "LC-58107" })}
        onCancel={() => setStatus({ type: "cancelled" })}
      />
    </div>
  )
}
