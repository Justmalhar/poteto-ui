"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

export default function ProgressLive() {
  const [value, setValue] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setValue((v) => {
        const next = Math.min(100, v + 10)
        if (next === 100) setRunning(false)
        return next
      })
    }, 500)
    return () => clearInterval(id)
  }, [running])
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-4">
      <Progress value={value}>
        <ProgressLabel>Downloading model weights</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Button
        size="sm"
        variant="secondary"
        disabled={running}
        onClick={() => {
          setValue(0)
          setRunning(true)
        }}
      >
        {value === 100 ? "Restart" : "Start"}
      </Button>
    </div>
  )
}
