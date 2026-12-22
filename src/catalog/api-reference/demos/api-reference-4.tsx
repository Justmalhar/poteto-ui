"use client"

import { ApiReference } from "@/components/templates/api-reference"
import { RECORDED, TEST_KEY, sampleSend, type ApiReply, type ApiSender } from "@/components/templates/api-reference-data"

const LOST = "The connection closed after five events."
const PARTIAL: ApiReply[] = [...RECORDED.slice(0, 6), { type: "error", code: "connection_lost", message: LOST, at: 960 }]

// Breaks on purpose. Turn stream off and the same request gets through.
const flaky: ApiSender = async function* (request, signal) {
  let events = 0
  for await (const reply of sampleSend(request, signal)) {
    yield reply
    if (reply.type === "event" && ++events === 5) throw new Error(LOST)
  }
}

export default function ApiReferenceCutOff() {
  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <ApiReference defaultApiKey={TEST_KEY} defaultReply={PARTIAL} onSend={flaky} />
    </div>
  )
}
