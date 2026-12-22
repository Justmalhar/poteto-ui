"use client"

import * as React from "react"
import { DiffReview, type ReviewFile, type ReviewStatus } from "@/components/ai/diff-review"

const FILES: ReviewFile[] = [
  {
    path: "config/limits.ts",
    hunks: [
      {
        id: "limit",
        oldStart: 7,
        conflict: "You set this to 250 after the agent read the file.",
        lines: [
          { type: "context", text: "export const limits = {" },
          { type: "removed", text: "  requestsPerMinute: 250," },
          { type: "added", text: "  requestsPerMinute: 120," },
          { type: "context", text: "  burst: 40," },
        ],
      },
    ],
  },
  {
    path: "src/api/rate-limit.ts",
    hunks: [
      {
        id: "header",
        oldStart: 31,
        reason: "Clients can see when to try again.",
        lines: [
          { type: "context", text: "  if (hits > limits.requestsPerMinute) {" },
          { type: "removed", text: "    return new Response(null, { status: 429 })" },
          { type: "added", text: "    return new Response(null, { status: 429, headers: { \"Retry-After\": \"60\" } })" },
          { type: "context", text: "  }" },
        ],
      },
    ],
  },
]

export default function DiffReviewConflict() {
  const [status, setStatus] = React.useState<ReviewStatus>("reviewing")
  const tries = React.useRef(0)
  return (
    <DiffReview
      className="max-w-[640px]"
      title="Tell clients when to try again"
      files={FILES}
      defaultDecisions={{ header: { verdict: "kept" } }}
      status={status}
      error="The branch moved while this was applied. Nothing changed on disk."
      onApply={() => {
        setStatus("applying")
        tries.current++
        setTimeout(() => setStatus(tries.current > 1 ? "applied" : "failed"), 1000)
      }}
      onUndo={() => setStatus("reviewing")}
    />
  )
}
