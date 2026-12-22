"use client"

import * as React from "react"
import { EmailDraft, type EmailDraftStatus } from "@/components/generative/email-draft"
import { launchUpdate, launchUpdateShort, northwind } from "@/components/generative/email-draft-data"

export default function EmailDraftReady() {
  const [message, setMessage] = React.useState(launchUpdate)
  const [status, setStatus] = React.useState<EmailDraftStatus>("ready")
  const [keep, setKeep] = React.useState<string[]>([])

  React.useEffect(() => {
    if (status !== "sending" && status !== "rewriting") return
    const timer = setTimeout(() => {
      if (status === "sending") return setStatus("sent")
      const kept = keep.length > 0 ? `${keep.join(" ")}\n\n` : ""
      setMessage((current) => ({ ...current, body: launchUpdateShort.replace("I will confirm", `${kept}I will confirm`) }))
      setStatus("ready")
    }, 1200)
    return () => clearTimeout(timer)
  }, [status, keep])

  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Here is the note to Priya and Ola. Change anything you like, then send it.</p>
      <EmailDraft
        message={message}
        onChange={setMessage}
        status={status}
        from="maya@northwind.co"
        organization={northwind}
        rewrites={["Shorter"]}
        onRewrite={(_, lines) => {
          setKeep(lines)
          setStatus("rewriting")
        }}
        onSend={() => setStatus("sending")}
        sentAt="Today, 9:42 AM"
        onUndo={() => setStatus("ready")}
      />
    </div>
  )
}
