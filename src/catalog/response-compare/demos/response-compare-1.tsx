"use client"

import * as React from "react"
import { ProviderIcon } from "@/components/ai/icons"
import { Message } from "@/components/ai/message"
import { ResponseCompare, type CompareDifference, type CompareResponse } from "@/components/ai/response-compare"

const RESPONSES: CompareResponse[] = [
  {
    id: "claude",
    name: "Claude Opus",
    icon: <ProviderIcon provider="claude" size={18} />,
    status: "done",
    seconds: 6.8,
    cost: 0.031,
    text: "Raise the price, but only for new customers.\n\n- New plans move to **$24** in March\n- Existing teams keep $19 for **twelve months**\n- Expect churn near **2%**\n\nThe renewals in June are your best test.",
  },
  {
    id: "gpt",
    name: "GPT",
    icon: <ProviderIcon provider="openai" size={18} />,
    status: "done",
    seconds: 4.1,
    cost: 0.018,
    text: "Raise it for everyone at the next renewal.\n\n- One price of **$24** for all teams\n- Give **sixty days** of notice\n- Expect churn near **5%**\n\nTwo price lists cost more support time than they save.",
  },
  {
    id: "gemini",
    name: "Gemini Pro",
    icon: <ProviderIcon provider="gemini" size={18} />,
    status: "done",
    seconds: 5.2,
    cost: 0.012,
    text: "Add a tier before you touch the old one.\n\n- A new plan at **$29** with audit logs\n- The $19 plan stays, with **sixty days** of notice for its new limits\n\nMost teams above ten seats will move on their own.",
  },
]

const DIFFERENCES: CompareDifference[] = [
  { label: "New price", values: { claude: "$24", gpt: "$24", gemini: "$29" } },
  { label: "Grace period", values: { claude: "twelve months", gpt: "sixty days", gemini: "sixty days" } },
  { label: "Expected churn", values: { claude: "2%", gpt: "5%" } },
]

export default function CompareThree() {
  const [selected, setSelected] = React.useState<string | null>(null)
  const [merged, setMerged] = React.useState<CompareResponse>()
  return (
    <div className="flex w-full max-w-[760px] flex-col gap-6 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>We charge $19 a seat and costs went up 14%. Should we raise the price?</Message>
      <ResponseCompare
        responses={RESPONSES}
        differences={DIFFERENCES}
        selectedId={selected}
        onSelect={setSelected}
        merged={merged}
        onMerge={() =>
          setMerged({
            id: "merged",
            name: "Merged answer",
            status: "done",
            seconds: 3.4,
            cost: 0.009,
            text: "Move new customers to **$24** in March and add a **$29** plan with audit logs. Existing teams keep $19 until June, with sixty days of notice. The three answers disagree on churn, so measure it on the March cohort before you change the old plan.",
          })
        }
      />
    </div>
  )
}
