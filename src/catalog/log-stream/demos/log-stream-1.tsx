"use client"

import * as React from "react"
import { LogStream, useLiveTail } from "@/components/dashboard/log-stream"
import { LOG_SEED_QUIET, makeLogEntry } from "@/components/dashboard/log-stream-data"

export default function LogStreamLive() {
  const [live, setLive] = React.useState(true)
  const entries = useLiveTail(LOG_SEED_QUIET, makeLogEntry, { live, interval: 1200 })
  return (
    <div className="w-full max-w-[820px]">
      <LogStream entries={entries} live={live} onLiveChange={setLive} height={380} />
    </div>
  )
}
