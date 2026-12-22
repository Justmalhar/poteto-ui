"use client"

import * as React from "react"
import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditSuggestion() {
  const [title, setTitle] = React.useState("New chat")
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-4">
      <InlineEdit
        label="Chat name"
        value={title}
        onSave={setTitle}
        suggestion="Late invoices in the May batch"
        className="min-h-14 text-title font-medium"
      />
      <p className="ml-auto max-w-[85%] rounded-lg bg-muted px-4 py-3 text-prose">Which invoices from the May batch are still unpaid?</p>
      <p className="text-prose">Four are open, worth 6,120 euros in total. The oldest is 31 days late.</p>
    </div>
  )
}
