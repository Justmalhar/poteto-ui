"use client"

import * as React from "react"
import { MinusIcon, PlusIcon } from "lucide-react"
import { ComputerUse, type ComputerUseStatus } from "@/components/ai/computer-use"

const ITEMS = [
  { name: "Oat milk, 1 l", price: 2.4, color: "bg-chart-4" },
  { name: "Rye bread", price: 3.1, color: "bg-chart-3" },
  { name: "Tomatoes, 500 g", price: 2.8, color: "bg-destructive" },
  { name: "Basil", price: 1.6, color: "bg-chart-5" },
]

function Basket({ counts, onChange }: { counts: number[]; onChange?: (index: number, count: number) => void }) {
  const total = ITEMS.reduce((sum, item, i) => sum + item.price * counts[i], 0)
  return (
    <div className="flex h-[480px] w-[360px] flex-col bg-card p-5 text-foreground">
      <p className="text-heading font-medium">Your basket</p>
      <p className="mt-1 text-label text-ink-3">Greenbasket, today 18:00 to 19:00</p>
      <div className="mt-4 flex flex-col">
        {ITEMS.map((item, i) => (
          <div key={item.name} className="flex h-[68px] items-center gap-3">
            <span className="grid size-11 place-items-center rounded-sm bg-wash"><span className={`size-5 rounded-full ${item.color}`} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-title font-medium">{item.name}</span>
              <span className="text-label text-ink-3 tabular-nums">€{item.price.toFixed(2)}</span>
            </span>
            <button type="button" aria-label={`Less ${item.name}`} onClick={() => onChange?.(i, Math.max(0, counts[i] - 1))} className="grid size-9 place-items-center rounded-full bg-wash outline-none focus-visible:shadow-focus"><MinusIcon className="size-4" /></button>
            <span className="w-4 text-center text-title font-medium tabular-nums">{counts[i]}</span>
            <button type="button" aria-label={`More ${item.name}`} onClick={() => onChange?.(i, counts[i] + 1)} className="grid size-9 place-items-center rounded-full bg-wash outline-none focus-visible:shadow-focus"><PlusIcon className="size-4" /></button>
          </div>
        ))}
      </div>
      <div className="mt-auto flex h-12 items-center justify-between rounded-md bg-ok px-4 text-title font-medium text-card">
        <span>Check out</span>
        <span className="tabular-nums">€{total.toFixed(2)}</span>
      </div>
    </div>
  )
}

const PLUS = { x: 304, y: 168, width: 36, height: 36 }
const url = "https://greenbasket.example/basket"

export default function ComputerUsePhone() {
  const [status, setStatus] = React.useState<ComputerUseStatus>("acting")
  const [counts, setCounts] = React.useState([1, 1, 1, 1])

  React.useEffect(() => {
    if (status !== "handing-back") return
    const id = setTimeout(() => setStatus("acting"), 1400)
    return () => clearTimeout(id)
  }, [status])

  return (
    <div className="w-full max-w-[320px]">
      <ComputerUse
        title="Reorder the weekly groceries"
        agent="Pip"
        status={status}
        screen={{ width: 360, height: 480 }}
        frames={[
          { id: "open", label: "Open the basket", url, view: <Basket counts={[1, 1, 1, 1]} /> },
          { id: "more", label: "Add a second rye bread", url, view: <Basket counts={counts} />, target: PLUS, click: true },
        ]}
        live={<Basket counts={counts} onChange={(index, count) => setCounts(counts.map((old, i) => (i === index ? count : old)))} />}
        onTakeOver={() => setStatus("you")}
        onHandBack={() => setStatus("handing-back")}
      />
    </div>
  )
}
