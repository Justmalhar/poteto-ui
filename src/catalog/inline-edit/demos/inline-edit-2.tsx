"use client"

import * as React from "react"
import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditSaving() {
  const [saved, setSaved] = React.useState("Weekly churn digest")
  const [name, setName] = React.useState("Churn digest, every Monday")
  const [status, setStatus] = React.useState<"idle" | "saving" | "failed">("failed")
  React.useEffect(() => {
    if (status !== "saving") return
    const timer = setTimeout(() => {
      setSaved(name)
      setStatus("idle")
    }, 1200)
    return () => clearTimeout(timer)
  }, [status, name])

  return (
    <div className="flex min-h-24 w-full max-w-[340px] flex-col gap-1 rounded-lg bg-card p-4 shadow-ring">
      <InlineEdit
        label="Agent name"
        value={name}
        status={status}
        onSave={(next) => {
          setName(next)
          setStatus("saving")
        }}
        onDiscard={() => {
          setName(saved)
          setStatus("idle")
        }}
        className="text-title font-medium"
      />
    </div>
  )
}
