"use client"

import { SessionWall } from "@/components/dashboard/session-wall"
import { useFleet } from "@/catalog/session-wall/fleet"

export default function SessionWallTeam() {
  const { now, sessions, respond } = useFleet(24)
  return (
    <div className="w-full max-w-[960px]">
      <SessionWall title="Support agents" sessions={sessions} now={now} onRespond={respond} />
    </div>
  )
}
