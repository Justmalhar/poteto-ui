"use client"

import { CheckoutCard } from "@/components/generative/checkout-card"
import { coffeeOrder } from "@/components/generative/checkout-card-data"

export default function CheckoutCardAfter() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <CheckoutCard order={coffeeOrder} status={{ type: "paid", receipt: "LC-58102", at: "today at 9:42 AM" }} />
      <CheckoutCard order={coffeeOrder} status={{ type: "refunded", receipt: "LC-58102-R", note: "Back on Visa ending 4242 in 3 to 5 days" }} />
      <CheckoutCard order={coffeeOrder} status={{ type: "cancelled" }} />
    </div>
  )
}
