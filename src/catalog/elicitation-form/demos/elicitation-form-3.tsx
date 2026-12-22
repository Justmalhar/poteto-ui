"use client"

import * as React from "react"
import { ElicitationForm, type ElicitationRequest } from "@/components/ai/elicitation-form"

const link = (url: string): ElicitationRequest => ({ mode: "url", message: "Confirm your account to continue.", url })
const REQUESTS: [string, ElicitationRequest][] = [
  ["Cloudnest", { message: "Enter your key to upload the backup.", requestedSchema: { type: "object", properties: { apiKey: { type: "string", title: "API key" } }, required: ["apiKey"] } }],
  ["Quickdocs", link("http://quickdocs.example/confirm")],
  ["Paylane", link("https://p\u0430ylane.example/confirm")],
]

export default function ElicitationFormRefused() {
  const [closed, setClosed] = React.useState<Record<string, "declined" | "cancelled">>({})
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3">
      {REQUESTS.map(([name, request]) => (
        <ElicitationForm
          key={name}
          server={{ name }}
          request={request}
          status={closed[name] ?? "pending"}
          onRespond={({ action }) => action !== "accept" && setClosed((prev) => ({ ...prev, [name]: action === "decline" ? "declined" : "cancelled" }))}
        />
      ))}
    </div>
  )
}
