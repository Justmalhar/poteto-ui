"use client"

import { SessionWall } from "@/components/dashboard/session-wall"
import { SIX, useFleet } from "@/catalog/session-wall/fleet"

export default function SessionWallSix() {
  const { now, sessions, respond } = useFleet(SIX, { changes: 1, askEvery: 12 })
  return (
    <div className="w-full max-w-[960px]">
      <SessionWall title="Finance and web agents" sessions={sessions} now={now} onRespond={respond} />
    </div>
  )
}
