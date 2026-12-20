"use client"

import * as React from "react"
import { PlusIcon, RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UsageMeter } from "@/components/dashboard/usage-meter"
import { wave } from "@/components/dashboard/stat-card-data"

const BASE = [
  { id: "agent", label: "Agent runs", value: 41_200 },
  { id: "chat", label: "Chat", value: 26_800 },
  { id: "search", label: "Web search", value: 9_400 },
]
const DAILY = wave(18, 4300, 900, 5, 40).map(Math.round)

export default function UsageMeterCredits() {
  const [days, setDays] = React.useState(0)
  const categories = BASE.map((c, i) => ({ ...c, value: c.value + days * [2600, 1300, 500][i] }))
  const daily = [...DAILY, ...Array.from({ length: days }, (_, i) => 4400 + ((i * 37) % 5) * 120)]
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3">
      <UsageMeter title="Credits" plan="Pro, 100K credits a month" categories={categories} limit={100_000} format="compact" daily={daily} resetsOn="Jan 4" />
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" className="bg-card" onClick={() => setDays((d) => d + 1)}>
          <PlusIcon data-icon="inline-start" aria-hidden />
          Add a day of usage
        </Button>
        <Button variant="ghost" size="sm" disabled={days === 0} onClick={() => setDays(0)}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Reset
        </Button>
      </div>
    </div>
  )
}
