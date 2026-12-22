"use client"

import { SessionReplay } from "@/components/dashboard/session-replay"
import { REFUND_SESSION } from "@/catalog/session-replay/sessions"

export default function SessionReplayNarrow() {
  return (
    <div className="w-full max-w-[380px]">
      <SessionReplay title="Refund a duplicate charge" description="Opened at the private step" steps={REFUND_SESSION} defaultTime={424} defaultSpeed={2} />
    </div>
  )
}
