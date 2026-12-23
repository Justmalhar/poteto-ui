"use client"

import * as React from "react"
import { MailIcon, RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolApproval, type ToolApprovalValues } from "@/components/ai/tool-approval"

const command = ({ to, subject, when }: ToolApprovalValues) => `mail.send --to ${to} --subject ${JSON.stringify(subject)} --when ${JSON.stringify(when)}`

export default function ToolApprovalEdit() {
  const [run, setRun] = React.useState(0)
  const [note, setNote] = React.useState("")

  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">The reply to Northwind is ready. Change anything that is off before I send it.</p>
      <ToolApproval
        key={run}
        name="Send email"
        icon={<MailIcon />}
        description="From support@halden.example"
        arguments={[
          { id: "to", label: "To", value: "billing@northwind.example", inputMode: "email" },
          { id: "subject", label: "Subject", value: "Your refund of $84.00" },
          { id: "when", label: "Send", value: "Now", options: ["Now", "In one hour", "Tomorrow at 9:00"] },
        ]}
        command={command}
        approveLabel="Send"
        denyReasons={["Wrong person", "Ask me again later", "Do not send emails"]}
        onApprove={({ values, edited }) => setNote(edited.length ? `Sent to ${values.to} with ${edited.length === 1 ? "1 change" : `${edited.length} changes`} of yours.` : `Sent to ${values.to} as written.`)}
        onDeny={() => setNote("The draft is kept.")}
      />
      {note && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-ui font-medium text-muted-foreground">{note}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setNote("")
              setRun((n) => n + 1)
            }}
          >
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Ask again
          </Button>
        </div>
      )}
    </div>
  )
}
