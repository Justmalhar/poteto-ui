"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"

export default function ComposerPaused() {
  const [plan, setPlan] = React.useState<"starter" | "team">("starter")
  const paused = plan === "starter"
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Composer
        defaultValue="Compare the three supplier quotes and flag anything that is not included in the price"
        status={paused ? "paused" : "idle"}
        notice={paused ? "All 40 messages for today are used. Opens again at 6:00 PM." : null}
        noticeAction={
          <Button type="button" variant="secondary" size="xs" onClick={() => setPlan("team")}>
            Upgrade
          </Button>
        }
        onFiles={() => {}}
        onMic={() => {}}
      />
      <p className="px-3 text-caption text-muted-foreground">
        {paused ? "The draft stays and can be edited. Nothing sends until the limit opens." : "You are on the Team plan. The draft is ready to send."}
      </p>
    </div>
  )
}
