"use client"

import * as React from "react"
import { EmailDraft, type EmailDraftStatus, type EmailMessage } from "@/components/generative/email-draft"

const start: EmailMessage = {
  to: [{ address: "#billing-launch" }],
  body: "Launch moves to Thursday. Two refund checks failed last night. Next update on Wednesday at noon.",
}

export default function EmailDraftMessage() {
  const [message, setMessage] = React.useState(start)
  const [status, setStatus] = React.useState<EmailDraftStatus>("ready")
  return (
    <div className="w-full max-w-sm rounded-xl bg-card p-3">
      <EmailDraft
        kind="message"
        message={message}
        onChange={setMessage}
        status={status}
        from="Maya, in Northwind chat"
        warnings={["This channel has 214 people in it."]}
        onSend={() => setStatus("sent")}
        sentAt="Today, 9:50 AM"
        onUndo={() => setStatus("ready")}
      />
    </div>
  )
}
