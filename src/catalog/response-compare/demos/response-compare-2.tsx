"use client"

import * as React from "react"
import { ProviderIcon } from "@/components/ai/icons"
import { ResponseCompare, type CompareResponse } from "@/components/ai/response-compare"

const RESPONSES: CompareResponse[] = [
  {
    id: "one",
    name: "Mistral Large",
    icon: <ProviderIcon provider="mistral" size={18} />,
    status: "done",
    seconds: 3.6,
    cost: 0.008,
    text: "Hi Tomas,\n\nYour order left Porto this morning, two days late. A pallet was mislabeled and we had to repack it. It should reach you on Thursday.\n\nI have taken the delivery fee off your bill.\n\nInes",
  },
  {
    id: "two",
    name: "Claude Sonnet",
    icon: <ProviderIcon provider="claude" size={18} />,
    status: "done",
    seconds: 4.4,
    cost: 0.011,
    text: "Hi Tomas,\n\nI am sorry, your order is late and we should have told you on Monday. We put the wrong label on a pallet. It is on the road now and arrives on Thursday before noon.\n\nDelivery is on us. If Thursday is too late, call me and I will find another way.\n\nInes",
  },
]

export default function CompareBlind() {
  const [selected, setSelected] = React.useState<string | null>(null)
  return (
    <div className="w-full max-w-[640px] rounded-xl bg-card p-4">
      <ResponseCompare blind responses={RESPONSES} selectedId={selected} onSelect={setSelected} />
    </div>
  )
}
