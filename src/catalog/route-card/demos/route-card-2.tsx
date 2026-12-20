"use client"

import { Message } from "@/components/ai/message"
import { RouteCard } from "@/components/generative/route-card"
import { officeToFerry } from "@/components/generative/route-card-data"

export default function RouteCardTransit() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">What if I take the train instead?</Message>
      <p className="text-prose font-normal text-foreground">Take the N to Montgomery, then the F streetcar two stops. The next N leaves in 4 minutes.</p>
      <RouteCard data={officeToFerry} defaultMode="transit" collapsedSteps={6} />
    </div>
  )
}
