"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { CheckoutCard, type CheckoutStatus } from "@/components/generative/checkout-card"
import { coffeeOrder } from "@/components/generative/checkout-card-data"

export default function CheckoutCardBankCheck() {
  const [status, setStatus] = React.useState<CheckoutStatus>({ type: "declined", reason: "The bank said the card has expired. Try another one." })
  const [ready, setReady] = React.useState(false)

  // The first payment needs a check at the bank, and the second one goes through.
  const verify: CheckoutStatus = {
    type: "verify",
    reason: "Approve the payment in your banking app, then come back here.",
    onContinue: () => setStatus({ type: "paid", receipt: "LC-58111" }),
  }

  return (
    <div className="w-full max-w-sm rounded-xl bg-card p-3">
      <CheckoutCard
        order={{ ...coffeeOrder, items: coffeeOrder.items.slice(0, 1), charges: [{ label: "Delivery", amount: 4 }], total: 52, terms: undefined }}
        status={status}
        provider="Stripe"
        paymentReady={ready}
        payment={
          <div className="flex flex-col items-center gap-2 rounded-sm bg-wash-faint px-3 py-4 text-center">
            <p className="text-ui font-medium">{ready ? "The test card is filled in" : "Your payment provider's card form goes here"}</p>
            <Button variant="outline" size="xs" onClick={() => setReady(!ready)}>{ready ? "Clear it" : "Use a test card"}</Button>
          </div>
        }
        onPay={() => setStatus(verify)}
        onCancel={() => setStatus({ type: "cancelled" })}
      />
    </div>
  )
}
