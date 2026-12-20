"use client"

import { useState } from "react"
import { Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const curves = [
  { name: "--pt-ease-out", use: "Default" },
  { name: "--pt-ease-pop", use: "Arrivals" },
  { name: "--pt-ease-spring", use: "Toggles" },
  { name: "--pt-ease-fold", use: "Size changes" },
  { name: "--pt-ease-squeeze", use: "Gestures" },
  { name: "--pt-ease-drain", use: "Leaving" },
]

export default function MotionEasing() {
  const [on, setOn] = useState(false)

  return (
    <Card className="w-full max-w-2xl">
      <CardContent className="@container flex flex-col gap-4">
        {curves.map((curve) => (
          <div key={curve.name} className="flex flex-col gap-2 @md:flex-row @md:items-center @md:gap-4">
            <div className="flex shrink-0 items-baseline gap-2 whitespace-nowrap @md:w-52">
              <span className="font-mono text-caption">{curve.name}</span>
              <span className="text-caption text-muted-foreground">{curve.use}</span>
            </div>
            <div className="relative h-3 w-full rounded-full bg-track @md:w-auto @md:flex-1">
              <span
                className="absolute top-0 size-3 rounded-full bg-foreground motion-reduce:transition-none!"
                style={{
                  left: on ? "calc(100% - 12px)" : "0px",
                  transition: `left var(--pt-dur-fold) var(${curve.name})`,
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
