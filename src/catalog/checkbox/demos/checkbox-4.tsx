"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"

const STEPS = ["Read the failing test", "Trace the null session", "Patch the middleware guard", "Run the suite again"]

export default function CheckboxAgentTaskList() {
  const [done, setDone] = useState<number[]>([0, 1])
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-label text-foreground">Plan</p>
        <span className="text-caption text-muted-foreground tabular-nums">{done.length} of {STEPS.length}</span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {STEPS.map((step, index) => {
          const checked = done.includes(index)
          return (
            <li key={step}>
              <label className="flex items-center gap-2.5 text-ui">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) => setDone(next ? [...done, index] : done.filter((item) => item !== index))}
                />
                <span className={checked ? "text-muted-foreground line-through" : "text-foreground"}>{step}</span>
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
