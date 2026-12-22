"use client"

import * as React from "react"
import { SendIcon, Trash2Icon } from "lucide-react"
import { ConfirmButton, type ConfirmButtonProps, type ConfirmStatus } from "@/components/ui/confirm-button"

type Row = Pick<ConfirmButtonProps, "mode" | "variant" | "labels" | "children"> & { title: string; note: string }

const ROWS: Row[] = [
  {
    mode: "press",
    title: "Revoke agent access",
    note: "Billing agent can no longer read invoices.",
    children: "Revoke",
    labels: { confirm: "Revoke access", running: "Revoking", done: "Revoked" },
  },
  {
    mode: "hold",
    title: "Delete workspace memory",
    note: "Removes 1,204 saved facts for everyone.",
    children: <><Trash2Icon aria-hidden />Hold to delete</>,
    labels: { confirm: "Delete all", running: "Deleting", done: "Deleted" },
  },
  {
    mode: "countdown",
    variant: "default",
    title: "Send the renewal offer",
    note: "Goes to 38 customers in Lisbon.",
    children: <><SendIcon aria-hidden />Send</>,
    labels: { running: "Sending", done: "Sent" },
  },
]

function ConfirmRow({ title, note, ...row }: Row) {
  const [status, setStatus] = React.useState<ConfirmStatus>("idle")
  React.useEffect(() => {
    if (status !== "running") return
    const timer = setTimeout(() => setStatus("done"), 1200)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <li className="flex flex-col items-start gap-3 p-4 @md:flex-row @md:items-center @md:justify-between">
      <div className="min-w-0">
        <p className="text-label font-medium">{title}</p>
        <p className="text-ui text-muted-foreground">{note}</p>
      </div>
      <ConfirmButton status={status} onConfirm={() => setStatus("running")} onUndo={() => setStatus("idle")} {...row} />
    </li>
  )
}

export default function ConfirmButtonModes() {
  return (
    <div className="@container w-full max-w-[540px]">
      <ul className="flex flex-col rounded-lg bg-card shadow-ring">
        {ROWS.map((row) => <ConfirmRow key={row.title} {...row} />)}
      </ul>
    </div>
  )
}
