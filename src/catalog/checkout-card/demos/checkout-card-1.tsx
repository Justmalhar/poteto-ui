"use client"

import * as React from "react"
import { CoffeeIcon, FilterIcon, PackageOpenIcon } from "lucide-react"
import { CheckoutCard, type CheckoutStatus } from "@/components/generative/checkout-card"
import { coffeeOrder, savedCards } from "@/components/generative/checkout-card-data"

const media = [<PackageOpenIcon key="beans" />, <FilterIcon key="filters" />, <CoffeeIcon key="dripper" />]
const order = { ...coffeeOrder, items: coffeeOrder.items.map((item, i) => ({ ...item, media: media[i] })) }

export default function CheckoutCardReady() {
  const [status, setStatus] = React.useState<CheckoutStatus>({ type: "ready" })

  React.useEffect(() => {
    if (status.type !== "paying") return
    const timer = setTimeout(() => setStatus({ type: "paid", receipt: "LC-58102", at: "today at 9:42 AM" }), 1400)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">I found the beans you liked last time. Say yes and I will order them.</p>
      <CheckoutCard
        order={order}
        status={status}
        methods={savedCards}
        provider="Stripe"
        onPay={() => setStatus({ type: "paying" })}
        onCancel={() => setStatus({ type: "cancelled" })}
      />
    </div>
  )
}
