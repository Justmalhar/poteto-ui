"use client"

import { SessionReplay } from "@/components/dashboard/session-replay"
import { REFUND_SESSION } from "@/catalog/session-replay/sessions"

export default function SessionReplayRefund() {
  return (
    <div className="w-full max-w-[960px]">
      <SessionReplay
        title="Refund a duplicate charge"
        description="Nova for Fernway Outfitters, 12 March, 14:02 UTC"
        steps={REFUND_SESSION}
        defaultTime={39}
        linkFor={(seconds) => `https://agents.fernway.example/sessions/ses_8f21?t=${seconds}`}
      />
    </div>
  )
}
