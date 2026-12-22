"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"
import { SwipeRow, SwipeRowGroup } from "@/components/ui/swipe-row"

const REQUESTS = [
  { id: "1", tool: "Send email", detail: "To 3 customers, with the May invoice" },
  { id: "2", tool: "Update record", detail: "Set Harbor Lane to the Team plan" },
  { id: "3", tool: "Run a query", detail: "Reads orders from the last 30 days" },
]

export default function SwipeRowApprovals() {
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const answer = (id: string, text: string) => setAnswers((all) => ({ ...all, [id]: text }))
  const left = REQUESTS.filter((request) => !answers[request.id]).length
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <p role="status" className="px-1 text-ui font-medium">{left ? `${left} waiting for you` : "All answered"}</p>
      <SwipeRowGroup>
        {REQUESTS.map((request) => (
          <div key={request.id} className="overflow-hidden rounded-md bg-card shadow-ring">
            <SwipeRow
              label={request.tool}
              className="min-h-14"
              done={answers[request.id] ? { label: answers[request.id], onUndo: () => answer(request.id, "") } : null}
              actions={[
                { id: "allow", label: "Allow", icon: <CheckIcon aria-hidden />, side: "start", onSelect: () => answer(request.id, `Allowed: ${request.tool}`) },
                { id: "deny", label: "Deny", icon: <XIcon aria-hidden />, variant: "destructive", onSelect: () => answer(request.id, `Denied: ${request.tool}`) },
              ]}
            >
              <span className="flex min-h-14 flex-col justify-center px-4 py-2">
                <span className="text-ui font-medium">{request.tool}</span>
                <span className="text-caption text-muted-foreground">{request.detail}</span>
              </span>
            </SwipeRow>
          </div>
        ))}
      </SwipeRowGroup>
    </div>
  )
}
