"use client"

import * as React from "react"
import { CreditCardIcon, TicketIcon } from "lucide-react"
import { ToolApproval } from "@/components/ai/tool-approval"

const HOLD = 90

export default function ToolApprovalExpiry() {
  const [left, setLeft] = React.useState(HOLD)
  const [answered, setAnswered] = React.useState(false)

  React.useEffect(() => {
    if (left <= 0 || answered) return
    const timer = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(timer)
  }, [left, answered])

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <ToolApproval
        name="Book two train seats"
        icon={<TicketIcon />}
        description="The operator holds this fare for 90 seconds"
        command="seats.book --train ICE-79 --date 2026-11-14 --seats 41,42 --total 'EUR 118.00'"
        approveLabel="Book"
        secondsLeft={left}
        onAskAgain={() => setLeft(HOLD)}
        onApprove={() => setAnswered(true)}
        onDeny={() => setAnswered(true)}
      />
      <ToolApproval
        name="Pay the hosting invoice"
        icon={<CreditCardIcon />}
        description="Asked at 14:02, open for ten minutes"
        command="invoices.pay --id INV-2291 --amount 'USD 340.00'"
        secondsLeft={0}
      />
    </div>
  )
}
