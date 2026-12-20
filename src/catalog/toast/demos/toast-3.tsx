"use client"

import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"

const toasts = createToastManager()

function deleteChat() {
  const id = toasts.add({
    title: "Chat deleted",
    description: "Trip plan for Kyoto",
    type: "info",
    timeout: 6000,
    actionProps: {
      children: "Undo",
      onClick: () => {
        toasts.close(id)
        toasts.add({ title: "Chat restored", type: "success" })
      },
    },
  })
}

function generate() {
  toasts.promise(new Promise<string>((resolve) => window.setTimeout(() => resolve("summary.pdf"), 1800)), {
    loading: { title: "Generating report", description: "Reading 14 sources." },
    success: (file) => ({ title: "Report ready", description: `${file} saved to Library.` }),
    error: { title: "Generation failed", description: "Try again in a minute." },
  })
}

export default function ToastActions() {
  return (
    <Toaster toastManager={toasts}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="destructive" onClick={deleteChat}>Delete chat</Button>
        <Button variant="secondary" onClick={generate}>Generate report</Button>
      </div>
    </Toaster>
  )
}
