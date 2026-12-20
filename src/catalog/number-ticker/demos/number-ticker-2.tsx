"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { NumberTicker } from "@/components/ai/number-ticker"

const RUNS = [
  { label: "Haiku", cost: 0.0042, latency: 0.8 },
  { label: "Sonnet", cost: 0.0315, latency: 2.4 },
  { label: "Opus", cost: 0.1875, latency: 6.1 },
]

export default function NumberTickerCost() {
  const [pick, setPick] = React.useState(1)
  const run = RUNS[pick]
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-card p-5">
      <div className="flex gap-1.5">
        {RUNS.map((r, i) => (
          <Button
            key={r.label}
            size="sm"
            variant={i === pick ? "default" : "secondary"}
            aria-pressed={i === pick}
            onClick={() => setPick(i)}
          >
            {r.label}
          </Button>
        ))}
      </div>
      <dl className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <dt className="text-caption text-muted-foreground">Cost per reply</dt>
          <dd>
            <NumberTicker
              value={run.cost}
              format={{ style: "currency", currency: "USD", minimumFractionDigits: 4 }}
              className="text-heading font-medium"
            />
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-caption text-muted-foreground">Median latency</dt>
          <dd className="text-heading font-medium">
            <NumberTicker value={run.latency} format={{ minimumFractionDigits: 1 }} />
            <span className="pl-0.5 text-ui text-muted-foreground">s</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
