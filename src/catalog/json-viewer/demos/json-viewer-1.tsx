"use client"

import { DatabaseIcon } from "lucide-react"
import { JsonViewer } from "@/components/ai/json-viewer"
import { ToolCall } from "@/components/ai/tool-call"

const RESULT = {
  request: { id: "req_7Qm2", took_ms: 184, authorization: "Bearer sk-demo-not-a-real-key" },
  orders: [
    {
      number: 48213,
      customer: { name: "Priya Nair", email: "priya@marlowpine.example", since: "2023-05-02" },
      paid: true,
      total: 1120.0,
      note: "Alder table, two boxes. Leave with the neighbour at number 14 if nobody opens, and call before 09:00 on the day.",
      lines: [
        { sku: "TBL-ALD-180", quantity: 1, price: 980.0 },
        { sku: "OIL-CARE-S", quantity: 4, price: 35.0 },
      ],
      refund: null,
    },
    { number: 48219, customer: { name: "Tomas Lind", email: "tomas@halden.example", since: "2025-11-18" }, paid: false, total: 240.0, note: "", lines: [{ sku: "CHR-ASH-02", quantity: 1, price: 240.0 }], refund: { reason: "sample", amount: 240.0 } },
  ],
  next_page: "ord_48219",
}

export default function JsonToolResult() {
  return (
    <div className="w-full max-w-[640px]">
      <ToolCall name="find_orders" description="Orders with an open refund" icon={<DatabaseIcon />} duration={0.2} defaultOpen>
        <JsonViewer title="Result" value={RESULT} redacted={["authorization"]} defaultDepth={3} />
      </ToolCall>
    </div>
  )
}
