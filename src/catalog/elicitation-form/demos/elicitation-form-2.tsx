"use client"

import * as React from "react"
import { LandmarkIcon } from "lucide-react"
import { ElicitationForm, type ElicitationStatus } from "@/components/ai/elicitation-form"

export default function ElicitationFormLink() {
  const [status, setStatus] = React.useState<ElicitationStatus>("pending")
  return (
    <ElicitationForm
      className="max-w-[520px]"
      server={{ name: "Ledgerline", icon: <LandmarkIcon /> }}
      tool="Match bank payments"
      request={{ mode: "url", message: "Connect your bank to match last month's payments. You sign in on our page, not in this chat.", url: "https://connect.ledgerline.example/bank/start?request=8f2c41" }}
      status={status}
      onRespond={({ action }) => setStatus(action === "accept" ? "waiting" : action === "decline" ? "declined" : "cancelled")}
      onContinue={() => setStatus("accepted")}
      onReopen={() => setStatus("pending")}
    />
  )
}
