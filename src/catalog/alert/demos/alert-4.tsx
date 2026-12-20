"use client"

import { useState } from "react"
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function AlertContextFull() {
  const [compacted, setCompacted] = useState(false)
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {compacted ? (
        <Alert variant="ok">
          <CircleCheckIcon />
          <AlertTitle>Compacted</AlertTitle>
          <AlertDescription>Older turns were summarized. 38% of context used.</AlertDescription>
          <AlertAction>
            <Button variant="ghost" size="sm" onClick={() => setCompacted(false)}>Undo</Button>
          </AlertAction>
        </Alert>
      ) : (
        <Alert variant="warn">
          <TriangleAlertIcon />
          <AlertTitle>Context 92% full</AlertTitle>
          <AlertDescription>Compact to keep the thread going.</AlertDescription>
          <AlertAction>
            <Button variant="secondary" size="sm" onClick={() => setCompacted(true)}>Compact</Button>
          </AlertAction>
        </Alert>
      )}
      <div className="flex h-14 items-center rounded-xl bg-card px-4 text-title text-muted-foreground shadow-ring">Reply to Opus</div>
    </div>
  )
}
