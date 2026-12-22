"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SessionReplay } from "@/components/dashboard/session-replay"
import { REFUND_SESSION } from "@/catalog/session-replay/sessions"

const FROM = 26
const LAST = REFUND_SESSION.findIndex((step) => step.id === "approve")
const STOP = REFUND_SESSION[LAST].start + 45

export default function SessionReplayLive() {
  const [now, setNow] = React.useState(FROM)

  // A scripted run. Your event stream sends the steps and the elapsed time instead.
  React.useEffect(() => {
    if (now >= STOP) return
    const id = setTimeout(() => setNow(now + 1), 1000)
    return () => clearTimeout(id)
  }, [now])

  const steps = React.useMemo(
    () =>
      REFUND_SESSION.slice(0, LAST + 1)
        .filter((step) => step.start < now)
        .map((step) => (step.start + step.duration > now ? { ...step, duration: now - step.start, status: "running" as const, cost: undefined, tokens: undefined } : step)),
    [now]
  )

  return (
    <div className="flex w-full max-w-[960px] flex-col items-center gap-3">
      <SessionReplay title="Refund a duplicate charge" description="Nova is working on this now" steps={steps} live duration={now} />
      <Button variant="outline" size="sm" onClick={() => setNow(FROM)}>
        <RotateCcwIcon aria-hidden data-icon="inline-start" />
        Run it again
      </Button>
    </div>
  )
}
