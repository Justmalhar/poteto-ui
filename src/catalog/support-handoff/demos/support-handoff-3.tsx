"use client"

import { SupportHandoff } from "@/components/templates/support-handoff"
import { TROUBLE, useDesk } from "@/catalog/support-handoff/use-desk"

export default function SupportHandoffTrouble() {
  const demo = useDesk(TROUBLE)
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <SupportHandoff {...demo} defaultSelected="elena" />
    </div>
  )
}
