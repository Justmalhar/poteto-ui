"use client"

import { useState } from "react"
import { Slider } from "@/components/ui/slider"

export default function SliderTemperature() {
  const [value, setValue] = useState(0.7)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-ui font-medium text-foreground">Temperature</span>
        <span className="text-ui text-muted-foreground tabular-nums">{value.toFixed(1)}</span>
      </div>
      <Slider
        value={value}
        min={0}
        max={1}
        step={0.1}
        onValueChange={(next) => setValue(Array.isArray(next) ? next[0] : next)}
        aria-label="Temperature"
      />
      <div className="flex justify-between text-caption text-muted-foreground">
        <span>Precise</span>
        <span>Creative</span>
      </div>
    </div>
  )
}
