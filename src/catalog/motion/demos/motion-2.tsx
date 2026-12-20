"use client"

import { useState } from "react"
import { Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const durations = [
  { name: "--pt-dur-instant", ms: 160, use: "Color, press, icon swap" },
  { name: "--pt-dur-quick", ms: 220, use: "Opacity, small moves" },
  { name: "--pt-dur-base", ms: 260, use: "Chip and dot states" },
  { name: "--pt-dur-settle", ms: 420, use: "Width morphs, panels" },
  { name: "--pt-dur-gesture", ms: 760, use: "Choreographed gesture" },
  { name: "--pt-dur-fold", ms: 820, use: "Proportional bars" },
]

export default function MotionDurations() {
  const [on, setOn] = useState(false)

  return (
    <Card className="w-full max-w-2xl">
      <CardContent className="@container flex flex-col gap-4">
        {durations.map((duration) => (
          <div key={duration.name} className="flex flex-col gap-1.5">
            <div className="flex flex-col gap-0.5 @md:flex-row @md:items-baseline @md:justify-between @md:gap-3">
              <span className="font-mono text-caption whitespace-nowrap">{duration.name}</span>
              <span className="text-caption text-muted-foreground">
                {duration.ms}ms, {duration.use}
              </span>
            </div>
            <div className="h-2 rounded-full bg-track" style={{ width: `${(duration.ms / 820) * 100}%` }}>
              <div
                className="h-full origin-left rounded-full bg-foreground motion-reduce:transition-none!"
                style={{
                  scale: on ? "1 1" : "0 1",
                  transition: on ? `scale var(${duration.name}) var(--pt-ease-out)` : "none",
                }}
              />
            </div>
          </div>
        ))}
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => setOn((value) => !value)}>
            {on ? <RotateCcw /> : <Play />}
            {on ? "Reset" : "Play"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
