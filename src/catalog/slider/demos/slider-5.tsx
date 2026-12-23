"use client"

import { Slider } from "@/components/ui/slider"

const EFFORT = [
  { value: 0, label: "Quick" },
  { value: 1, label: "Balanced" },
  { value: 2, label: "Deep" },
  { value: 3, label: "Max" },
]

export default function SliderStops() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 rounded-lg bg-card p-5">
      <div className="flex flex-col gap-3">
        <span className="text-ui font-medium text-foreground">Thinking effort</span>
        <Slider defaultValue={2} min={0} max={3} stops={EFFORT} formatValue={(value) => EFFORT[value].label} aria-label="Thinking effort" />
      </div>
      <div className="flex flex-col gap-8">
        <div className="flex items-baseline justify-between">
          <span className="text-ui font-medium text-foreground">Longest answer</span>
          <span className="text-caption text-muted-foreground">Starts at 4k tokens</span>
        </div>
        <Slider defaultValue={9} min={1} max={16} defaultMark={4} showValue formatValue={(value) => `${value}k`} aria-label="Longest answer" />
      </div>
    </div>
  )
}
