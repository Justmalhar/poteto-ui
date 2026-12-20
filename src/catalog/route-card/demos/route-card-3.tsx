"use client"

import { Message } from "@/components/ai/message"
import { RouteCard, type RouteData } from "@/components/generative/route-card"
import { officeToFerry } from "@/components/generative/route-card-data"

// No transit plan in this answer, so its tab shows disabled.
const walkOnly: RouteData = { ...officeToFerry, plans: { walk: officeToFerry.plans.walk, bike: officeToFerry.plans.bike, drive: officeToFerry.plans.drive } }

export default function RouteCardWalk() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">It is sunny out, can I just walk there?</Message>
      <p className="text-prose font-normal text-foreground">Easily. It is a flat 41 minute walk, and Mission St has the widest sidewalks for most of it.</p>
      <RouteCard data={walkOnly} defaultMode="walk" />
    </div>
  )
}
