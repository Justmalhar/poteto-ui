"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { EmailDraft, type EmailDraftStatus } from "@/components/generative/email-draft"
import { launchUpdate, northwind } from "@/components/generative/email-draft-data"

const words = launchUpdate.body.split(/(?<=\s)/)

export default function EmailDraftWriting() {
  const [written, setWritten] = React.useState(24)
  const [message, setMessage] = React.useState({ ...launchUpdate, to: [], attachments: [], body: words.slice(0, 24).join("") })
  const [status, setStatus] = React.useState<EmailDraftStatus>("drafting")
  const [tried, setTried] = React.useState(false)

  React.useEffect(() => {
    if (status !== "drafting") return
    const timer = setTimeout(() => {
      const next = Math.min(written + 3, words.length)
      setWritten(next)
      setMessage((current) => ({ ...current, body: words.slice(0, next).join("") }))
      if (next === words.length) setStatus("ready")
    }, 140)
    return () => clearTimeout(timer)
  }, [status, written])

  React.useEffect(() => {
    if (status !== "sending") return
    const timer = setTimeout(() => {
      setStatus(tried ? "sent" : "failed")
      setTried(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [status, tried])

  return (
    <div className="w-full max-w-xl rounded-xl bg-card p-3 @md:p-5">
      <EmailDraft
        message={message}
        onChange={(next) => setMessage({ ...message, ...next } as typeof message)}
        status={status}
        from="maya@northwind.co"
        organization={northwind}
        onSend={() => setStatus("sending")}
        problem="The mail server did not answer. Your text is safe here."
        sentAt="Today, 9:44 AM"
        actions={
          <AnswerCardAction
            disabled={status === "drafting"}
            onClick={() => {
              setWritten(0)
              setTried(false)
              setMessage((current) => ({ ...current, to: [], body: "" }))
              setStatus("drafting")
            }}
          >
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Write again
          </AnswerCardAction>
        }
      />
    </div>
  )
}
