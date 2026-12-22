"use client"

import * as React from "react"
import { NumberField } from "@/components/ui/number-field"

export default function NumberFieldModel() {
  const [temperature, setTemperature] = React.useState<number | null>(0.7)
  const [tokens, setTokens] = React.useState<number | null>(128000)
  const [budget, setBudget] = React.useState<number | null>(25)
  return (
    <div className="flex w-full max-w-[340px] flex-col gap-5 rounded-lg bg-card p-5 shadow-ring">
      <div>
        <p className="text-title font-medium">Support agent</p>
        <p className="text-ui text-muted-foreground">Drag a label, or type 128k.</p>
      </div>
      <NumberField label="Temperature" scrub value={temperature} onValueChange={setTemperature} min={0} max={2} step={0.1} decimals={2} resetValue={0.7} />
      <NumberField label="Context limit" scrub value={tokens} onValueChange={setTokens} min={1000} max={200000} step={1000} decimals={0} unit="tokens" resetValue={64000} />
      <NumberField label="Monthly budget" scrub value={budget} onValueChange={setBudget} min={0} max={500} step={5} decimals={2} prefix="$" resetValue={25} />
    </div>
  )
}
