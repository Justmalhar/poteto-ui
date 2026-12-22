"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ExpandableText } from "@/components/ui/expandable-text"

const NOTES = [
  { who: "Planner", text: "Split the audit into four passes: billing, access, storage and logs. Billing goes first because its export closes at 17:00. Access can run beside it, since they share no tables. Storage waits for the new bucket names from Ines. Logs come last and only cover the past 30 days." },
  { who: "Reviewer", text: "Billing is clean apart from two invoices with the same number, 20418. Both are for Northwind and both were paid. I left them alone and wrote to accounts. The access pass found one contractor whose account should have closed on 2 June. It is now disabled, and the owner has been told." },
]

export default function ExpandableTextControlled() {
  const [open, setOpen] = React.useState([true, false])
  const all = open.every(Boolean)
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-lg bg-card p-4 shadow-ring">
      <div className="flex items-center justify-between">
        <span className="text-title font-medium">Agent notes</span>
        <Button size="sm" variant="secondary" onClick={() => setOpen([!all, !all])}>{all ? "Fold all" : "Open all"}</Button>
      </div>
      {NOTES.map(({ who, text }, i) => (
        <div key={who} className="flex flex-col gap-1 text-ui">
          <span className="font-medium">{who}</span>
          <ExpandableText
            lines={2}
            open={open[i]}
            onOpenChange={(next) => setOpen((was) => was.map((o, j) => (j === i ? next : o)))}
            className="text-muted-foreground"
          >
            {text}
          </ExpandableText>
        </div>
      ))}
    </div>
  )
}
