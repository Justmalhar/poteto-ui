"use client"

import * as React from "react"
import { NumberField } from "@/components/ui/number-field"

export default function NumberFieldStates() {
  const [rate, setRate] = React.useState<number | null>(900)
  const [penalty, setPenalty] = React.useState<number | null>(null)
  return (
    <div className="grid w-full max-w-[560px] gap-5 rounded-lg bg-card p-5 shadow-ring grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]">
      <NumberField label="Requests a minute" value={rate} onValueChange={setRate} min={1} max={600} decimals={0} />
      <NumberField label="Presence penalty" value={penalty} onValueChange={setPenalty} min={-2} max={2} step={0.1} placeholder="Model default" resetValue={null} />
      <NumberField label="Messages a day" defaultValue={10000} steppers={false} decimals={0} readOnly />
      <NumberField label="Seats" defaultValue={12} decimals={0} disabled />
    </div>
  )
}
