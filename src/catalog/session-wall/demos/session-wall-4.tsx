"use client"

import { SessionWall } from "@/components/dashboard/session-wall"
import { useFleet } from "@/catalog/session-wall/fleet"

export default function SessionWallPaused() {
  const { now, sessions, respond } = useFleet(24, { changes: 3, askEvery: 3 })
  return (
    <div className="w-full max-w-[380px]">
      <SessionWall title="Support agents" sessions={sessions} now={now} onRespond={respond} defaultPaused />
    </div>
  )
}
