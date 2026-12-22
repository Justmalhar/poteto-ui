"use client"

import * as React from "react"
import { NumberField } from "@/components/ui/number-field"

const PRICE = { input: 2.5, output: 10 }

export default function NumberFieldCost() {
  const [chats, setChats] = React.useState<number | null>(12000)
  const [input, setInput] = React.useState<number | null>(3200)
  const [output, setOutput] = React.useState<number | null>(450)
  const total = ((chats ?? 0) * ((input ?? 0) * PRICE.input + (output ?? 0) * PRICE.output)) / 1e6
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-4 rounded-lg bg-card p-4 shadow-ring">
      <div>
        <p className="text-caption text-muted-foreground">Estimated cost a month</p>
        <p className="text-figure font-medium tabular-nums">${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
      </div>
      <NumberField label="Chats a month" scrub steppers={false} value={chats} onValueChange={setChats} min={0} max={10_000_000} step={500} decimals={0} />
      <NumberField label="Prompt" scrub steppers={false} value={input} onValueChange={setInput} min={0} max={200000} step={100} decimals={0} unit="tokens" />
      <NumberField label="Answer" scrub steppers={false} value={output} onValueChange={setOutput} min={0} max={32000} step={50} decimals={0} unit="tokens" />
    </div>
  )
}
