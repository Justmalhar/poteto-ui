"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { ElicitationForm, type ElicitationRequest, type ElicitationStatus } from "@/components/ai/elicitation-form"

const REQUEST: ElicitationRequest = {
  message: "The workshop needs a room before invites go out.",
  requestedSchema: {
    type: "object",
    properties: {
      people: { type: "integer", title: "People", minimum: 2, maximum: 40, default: 60 },
      room: { type: "string", title: "Room", enum: ["Atrium", "Boathouse", "Library", "Loft", "Workshop"] },
      needs: { type: "array", title: "Needs", items: { anyOf: [{ const: "screen", title: "Screen" }, { const: "coffee", title: "Coffee" }, { const: "ramp", title: "Step-free door" }] }, default: ["screen"] },
      note: { type: "string", title: "Note for the front desk", maxLength: 300 },
    },
    required: ["people", "room"],
  },
}

export default function ElicitationFormNarrow() {
  const [status, setStatus] = React.useState<ElicitationStatus>("pending")
  return (
    <ElicitationForm
      className="max-w-[320px]"
      server={{ name: "Roomkeeper", icon: <CalendarIcon /> }}
      tool="Book a room"
      request={REQUEST}
      status={status}
      errors={{ people: "Every room holds 40 or fewer" }}
      deadline="Waits 4 more minutes"
      onRespond={({ action }) => setStatus(action === "accept" ? "accepted" : action === "decline" ? "declined" : "cancelled")}
      onReopen={() => setStatus("pending")}
    />
  )
}
