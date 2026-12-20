"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from "@/components/ui/toast"

const toasts = createToastManager()

const pool = [
  { type: "error", title: "Payment declined", description: "Try another card.", action: "Retry" },
  { type: "info", title: "Kai joined your project", description: "They can comment and copy." },
  { type: "success", title: "brand-kit.zip uploaded", description: "Saved to Launch week." },
  { type: "warning", title: "Storage is 92% full", description: "Exports pause at the limit." },
  { type: "success", title: "Agent finished", description: "Support triage closed 18 tickets." },
]

let next = 0
function push() {
  const item = pool[next++ % pool.length]
  toasts.add({
    title: item.title,
    description: item.description,
    type: item.type,
    timeout: 0,
    actionProps: item.action
      ? { children: item.action, onClick: () => toasts.add({ title: "Payment complete", description: "Your card was charged.", type: "success", timeout: 0 }) }
      : undefined,
  })
}

function Stack() {
  const { toasts: list } = useToastManager()
  return list.map((item) => (
    <Toast key={item.id} toast={item}>
      <ToastContent>
        <ToastIcon type={item.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

export default function ToastStackDemo() {
  React.useEffect(() => {
    if (next === 0) for (let i = 0; i < 3; i++) push()
  }, [])

  return (
    <ToastProvider toastManager={toasts} limit={3}>
      <div className="flex w-full max-w-[360px] flex-col items-center gap-4">
        <ToastViewport className="relative inset-auto h-52 w-full max-w-none">
          <Stack />
        </ToastViewport>
        <Button variant="secondary" size="sm" onClick={push}>Add toast</Button>
      </div>
    </ToastProvider>
  )
}
