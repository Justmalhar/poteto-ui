"use client"

import * as React from "react"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { SplitButton } from "@/components/ui/split-button"

const menu = (
  <>
    <DropdownMenuItem>Save as a copy</DropdownMenuItem>
    <DropdownMenuItem>Save and share</DropdownMenuItem>
  </>
)

export default function SplitButtonStates() {
  const [saving, setSaving] = React.useState(true)

  React.useEffect(() => {
    if (!saving) return
    const timer = setTimeout(() => setSaving(false), 2400)
    return () => clearTimeout(timer)
  }, [saving])

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-ui font-medium">{saving ? "Saving the prompt" : "Prompt saved"}</span>
        <SplitButton loading={saving} onClick={() => setSaving(true)} menu={menu} menuLabel="More ways to save">
          Save
        </SplitButton>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-ui font-medium text-muted-foreground">You can view this prompt, not change it</span>
        <SplitButton variant="secondary" disabled menu={menu} menuLabel="More ways to save">
          Save
        </SplitButton>
      </div>
    </div>
  )
}
