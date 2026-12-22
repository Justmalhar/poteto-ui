"use client"

import { SessionWall } from "@/components/dashboard/session-wall"
import { useFleet } from "@/catalog/session-wall/fleet"

export default function SessionWallFleet() {
  const { now, sessions, respond } = useFleet(200, { changes: 12, askEvery: 4 })
  return (
    <div className="w-full max-w-[1100px]">
      <SessionWall title="Every session" sessions={sessions} now={now} onRespond={respond} />
    </div>
  )
}
