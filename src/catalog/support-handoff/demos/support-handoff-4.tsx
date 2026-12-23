"use client"

import { SupportHandoff } from "@/components/templates/support-handoff"
import { FRESH, useDesk } from "@/catalog/support-handoff/use-desk"

export default function SupportHandoffPhone() {
  const demo = useDesk(FRESH)
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <SupportHandoff {...demo} defaultSelected="jonas" defaultOpen />
      </div>
    </div>
  )
}
