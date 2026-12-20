"use client"

import * as React from "react"
import { DatabaseIcon } from "lucide-react"
import { ToolFailure } from "@/components/ai/tool-failure"

const ERRORS = [
  "Connection refused: replica db-read-2 is not accepting connections.",
  "Connection refused: replica db-read-2 is still restarting.",
  "Connection refused: no healthy read replicas in us-east-1.",
]

export default function ToolFailureAttempts() {
  const [attempt, setAttempt] = React.useState(1)
  const [retrying, setRetrying] = React.useState(false)

  React.useEffect(() => {
    if (!retrying) return
    const timer = setTimeout(() => {
      setRetrying(false)
      setAttempt((a) => (a >= 3 ? 1 : a + 1))
    }, 1200)
    return () => clearTimeout(timer)
  }, [retrying])

  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <ToolFailure
        name="Query database"
        icon={<DatabaseIcon />}
        description="Weekly active users by region"
        error={ERRORS[attempt - 1]}
        attempt={attempt}
        maxAttempts={3}
        retrying={retrying}
        onRetry={() => setRetrying(true)}
      />
      <p className="text-prose font-normal text-muted-foreground">
        While the query is down I can still draft the summary from last week&apos;s numbers.
      </p>
    </div>
  )
}
