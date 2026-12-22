"use client"

import * as React from "react"
import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditLimits() {
  const [short, setShort] = React.useState("Night shift triage")
  const [long, setLong] = React.useState("Compare the three hosting quotes from Atlas, Fjord and Kestrel before the budget review on Friday")
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-5 rounded-lg bg-card p-4 shadow-ring">
      <div className="flex min-h-14 flex-col gap-1">
        <span className="text-caption text-muted-foreground">Up to 24 letters</span>
        <InlineEdit label="Agent name" maxLength={24} value={short} onSave={setShort} className="text-label font-medium" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">Too long for the row</span>
        <InlineEdit label="Task" value={long} onSave={setLong} className="text-label font-medium" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">Locked by an admin</span>
        <InlineEdit label="Workspace" value="Northwind Finance" onSave={() => {}} disabled className="text-label font-medium" />
      </div>
    </div>
  )
}
