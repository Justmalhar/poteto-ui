"use client"

import * as React from "react"
import { RefusalNotice, type RefusalState } from "@/components/ai/refusal-notice"

export default function RefusalNoticeVerify() {
  const [basket, setBasket] = React.useState<RefusalState>({ type: "verify", label: "Verify my age" })
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-3">
      <RefusalNotice
        state={basket}
        limit={{ by: "law", name: "Alcohol Sales Act, section 12", rule: "Orders with wine are for people over 18." }}
        reason="Your basket has two bottles of wine."
        alternatives={[{ id: "without", label: "Order without the wine" }]}
        onChoose={() => setBasket({ type: "allowed", by: "Removing the wine" })}
        onVerify={() => setBasket({ type: "allowed", by: "The age check" })}
      />
      <RefusalNotice
        state={{ type: "refused" }}
        limit={{ by: "law", rule: "A letter addressed to someone else is private." }}
        reason="This scan is a sealed letter to your neighbour."
      />
    </div>
  )
}
