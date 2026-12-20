"use client"

import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"

const toasts = createToastManager()

const kinds = [
  { type: "success", label: "Success", title: "Memory updated", description: "Saved that you prefer metric units." },
  { type: "error", label: "Error", title: "Message failed to send", description: "Check your connection and retry." },
  { type: "warning", label: "Warning", title: "Context 92% full", description: "Older turns will be summarised soon." },
  { type: "info", label: "Info", title: "Kai joined the project", description: "They can read and reply in chats." },
  { type: "loading", label: "Loading", title: "Uploading 3 files", description: "q3-revenue.csv and 2 more." },
] as const

export default function ToastTypes() {
  return (
    <Toaster toastManager={toasts}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {kinds.map(({ label, ...toast }) => (
          <Button key={label} variant="outline" size="sm" onClick={() => toasts.add(toast)}>
            {label}
          </Button>
        ))}
      </div>
    </Toaster>
  )
}
