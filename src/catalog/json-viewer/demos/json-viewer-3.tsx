"use client"

import { JsonViewer } from "@/components/ai/json-viewer"

const BROKEN = `{
  "tool": "send_invoice",
  "arguments": {
    "customer": "Halden Rail",
    "lines": [
      { "text": "Night service", "hours": 6 },
      { "text": "Spare parts" "price": 412.5 }
    ]
  }
}`

const CUT = `{"query":"open tickets","count":3,"tickets":[{"id":9007199254740993,"title":"Gate 4 does not open","tags":["door","urgent"]},{"id":9007199254740995,"title":"Printer in hall B prin`

export default function JsonBroken() {
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-4">
      <div className="rounded-xl bg-card p-4">
        <JsonViewer title="What the model wrote" json={BROKEN} defaultDepth={4} />
      </div>
      <div className="rounded-xl bg-card p-4">
        <JsonViewer title="Tool output" json={CUT} truncated="The server stopped at 64 KB of 212 KB." defaultDepth={3} />
      </div>
    </div>
  )
}
