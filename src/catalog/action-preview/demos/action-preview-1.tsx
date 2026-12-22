"use client"

import * as React from "react"
import { ActionPreview, type ActionPreviewState, type ActionValues, type PreviewResult } from "@/components/ai/action-preview"

const CHARGES = [
  ["10482", "Priya Raman", 45.8],
  ["10485", "Tom Aldous", 128],
  ["10491", "Ines Correia", 19.5],
  ["10492", "Ines Correia", 32.25],
  ["10503", "Kwame Boateng", 74.9],
  ["10510", "Lena Fischer", 210.4],
  ["10511", "Marc Dubois", 58.15],
  ["10527", "Aiko Tanaka", 41],
] as const

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

// Stands in for the dry run your server does.
function dryRun(values: ActionValues): PreviewResult {
  const limit = Number(values.limit)
  const hit = CHARGES.filter(([, , amount]) => amount <= limit)
  return {
    id: `preview-${values.limit}`,
    impact: [
      { value: String(hit.length), label: "orders" },
      { value: String(new Set(hit.map(([, name]) => name)).size), label: "people" },
      { value: usd.format(hit.reduce((sum, [, , amount]) => sum + amount, 0)), label: "paid back" },
    ],
    changes: hit.map(([order, name, amount]) => ({ id: order, label: `${order}, ${name}`, before: usd.format(amount * 2), after: usd.format(amount) })),
    permanent: "A refund cannot be taken back. Each person also gets an email.",
  }
}

const isAmount = (text: string) => /^\d+(\.\d{1,2})?$/.test(text)

const START = { limit: "150", reason: "Duplicate charge" }

export default function ActionPreviewRefund() {
  const [values, setValues] = React.useState<ActionValues>(START)
  const [state, setState] = React.useState<ActionPreviewState>({ type: "ready", preview: dryRun(START) })
  const valid = isAmount(values.limit)
  const preview = "preview" in state ? state.preview : undefined
  return (
    <ActionPreview
      className="max-w-[460px]"
      title="Refund the double charges from Monday"
      target="Harbor Goods, live payments"
      state={state}
      arguments={[
        { id: "limit", label: "Largest refund, USD", value: values.limit, inputMode: "decimal", error: valid ? undefined : "Enter an amount, such as 150" },
        { id: "reason", label: "Reason on receipt", value: values.reason, options: ["Duplicate charge", "Requested by customer", "Billing error"] },
      ]}
      approveLabel={`Refund ${preview?.impact[0].value ?? ""} orders`}
      onPreview={(next) => {
        setValues(next)
        setState({ type: "loading", preview })
        setTimeout(() => setState({ type: "ready", preview: isAmount(next.limit) || !preview ? dryRun(next) : preview }), 900)
      }}
      onApprove={() => {
        setState({ type: "running", preview })
        setTimeout(() => setState({ type: "done", title: `Refunded ${preview?.impact[2].value}`, detail: `${preview?.impact[0].value} orders, the same as in the preview.` }), 1600)
      }}
      onDeny={() => setState({ type: "denied" })}
    />
  )
}
