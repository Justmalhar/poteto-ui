"use client"

import * as React from "react"
import { ClaimCheck, type Claim } from "@/components/ai/claim-check"

const REPORT = { url: "https://harborgoods.example/investors/q3-report", title: "Third quarter report" }
const NOTICE = { url: "https://news.harborgoods.example/leeds-opening", title: "Our new home in Leeds" }

const ANSWER: (string | Claim)[] = [
  "Harbor Goods had a strong third quarter.",
  " ",
  {
    id: "revenue",
    text: "Revenue grew 18% to $4.2 million.",
    verdict: "supported",
    passages: [{ source: REPORT, text: "Revenue for the quarter was $4.2 million, up 18% on last year.", match: "$4.2 million, up 18%" }],
  },
  {
    id: "repeat",
    text: "Most of it came from repeat customers.",
    verdict: "partly",
    note: "Repeat customers were the largest group, but less than half.",
    passages: [{ source: REPORT, text: "Repeat customers made up 47% of sales, more than any other group.", match: "47% of sales" }],
    correction: "Repeat customers were the largest group, with 47% of sales.",
  },
  "\n\n",
  {
    id: "leeds",
    text: "The Leeds warehouse opened in August.",
    verdict: "contradicted",
    passages: [{ source: NOTICE, text: "On 9 September we opened the doors of our second warehouse, in Leeds.", match: "On 9 September" }],
    correction: "The Leeds warehouse opened on 9 September.",
  },
  {
    id: "delivery",
    text: "It cut delivery times by two days.",
    verdict: "supported",
    passages: [{ source: NOTICE, text: "Orders to the north now arrive two days sooner.", match: "two days sooner" }],
  },
  {
    id: "returns",
    text: "Returns fell for the first time in three years.",
    verdict: "unsupported",
    note: "Neither source gives a number for returns.",
  },
]

export default function ClaimCheckReview() {
  const [answer, setAnswer] = React.useState(ANSWER)
  return (
    <ClaimCheck
      className="max-w-[560px]"
      answer={answer}
      defaultClaimId="leeds"
      onCorrect={(claim) =>
        setAnswer((parts) =>
          parts.map((part) =>
            typeof part !== "string" && part.id === claim.id
              ? { ...part, text: claim.correction ?? part.text, verdict: "supported", note: undefined, correction: undefined }
              : part
          )
        )
      }
      onRemove={(claim) => setAnswer((parts) => parts.filter((part) => typeof part === "string" || part.id !== claim.id))}
    />
  )
}
