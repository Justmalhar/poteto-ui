"use client"

import * as React from "react"
import { CheckoutCard, type CheckoutStatus } from "@/components/generative/checkout-card"
import { deskOrder, savedCards } from "@/components/generative/checkout-card-data"

export default function CheckoutCardSoldOut() {
  const [order, setOrder] = React.useState(deskOrder)
  const [status, setStatus] = React.useState<CheckoutStatus>({ type: "ready" })

  React.useEffect(() => {
    if (status.type !== "checking") return
    const timer = setTimeout(() => {
      setOrder((current) => ({ ...current, id: "quote_90c5", total: 177 }))
      setStatus({ type: "ready" })
    }, 1100)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-3 @md:p-5">
      <CheckoutCard
        order={order}
        status={status}
        methods={savedCards}
        onRemoveItem={(id) => {
          setOrder({ ...order, items: order.items.filter((item) => item.id !== id) })
          setStatus({ type: "checking" })
        }}
        onPay={() => setStatus({ type: "paid", receipt: "PF-22031" })}
        onCancel={() => setStatus({ type: "cancelled" })}
      />
    </div>
  )
}
