"use client"

import * as React from "react"
import { PackageIcon } from "lucide-react"
import { ElicitationForm, type ElicitationRequest, type ElicitationStatus } from "@/components/ai/elicitation-form"

const REQUEST: ElicitationRequest = {
  message: "The order has no delivery details yet. How should the 3 boxes for Studio Marlow travel?",
  requestedSchema: {
    type: "object",
    properties: {
      service: { type: "string", title: "Service", oneOf: [{ const: "std", title: "Standard, 3 days, €14" }, { const: "exp", title: "Next day, €29" }], default: "std" },
      pickup: { type: "string", title: "Pickup day", format: "date", default: "2026-09-14" },
      contact: { type: "string", title: "Contact at the door", format: "email", description: "Gets the tracking link." },
      fragile: { type: "boolean", title: "Fragile", description: "Adds a label and a second pair of hands." },
    },
    required: ["service", "pickup", "contact"],
  },
}

export default function ElicitationFormShipment() {
  const [status, setStatus] = React.useState<ElicitationStatus>("pending")

  React.useEffect(() => {
    if (status !== "sending") return
    const id = setTimeout(() => setStatus("accepted"), 1200)
    return () => clearTimeout(id)
  }, [status])

  return (
    <ElicitationForm
      className="max-w-[520px]"
      server={{ name: "Parcelway", icon: <PackageIcon /> }}
      tool="Create shipment"
      request={REQUEST}
      status={status}
      onRespond={({ action }) => setStatus(action === "accept" ? "sending" : action === "decline" ? "declined" : "cancelled")}
      onReopen={() => setStatus("pending")}
    />
  )
}
