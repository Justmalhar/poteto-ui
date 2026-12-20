"use client"

import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"

const toasts = createToastManager()

export default function ToastDefault() {
  return (
    <Toaster toastManager={toasts}>
      <Button
        variant="secondary"
        onClick={() =>
          toasts.add({
            title: "Chat exported",
            description: "pricing-analysis.md is in Downloads.",
            type: "success",
          })
        }
      >
        Export chat
      </Button>
    </Toaster>
  )
}
