"use client"

import * as React from "react"
import { EmailDraft, type EmailDraftStatus } from "@/components/generative/email-draft"
import { northwind, quoteFollowUp } from "@/components/generative/email-draft-data"

export default function EmailDraftChecks() {
  const [message, setMessage] = React.useState(quoteFollowUp)
  const [status, setStatus] = React.useState<EmailDraftStatus>("ready")
  return (
    <div className="w-full max-w-xl rounded-xl bg-card p-3 @md:p-5">
      <EmailDraft
        message={message}
        onChange={setMessage}
        status={status}
        from="maya@northwind.co"
        organization={northwind}
        onAttach={() => setMessage({ ...message, attachments: [...(message.attachments ?? []), { name: "quote-40-seats.pdf", size: "112 KB" }] })}
        onSend={() => setStatus("sent")}
        sentAt="Today, 4:15 PM"
      />
    </div>
  )
}
