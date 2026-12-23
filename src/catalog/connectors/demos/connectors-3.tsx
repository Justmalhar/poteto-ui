"use client"

import { Connectors } from "@/components/templates/connectors"
import { NEW_HERE, useApps } from "@/catalog/connectors/use-apps"

export default function ConnectorsFirst() {
  const demo = useApps(NEW_HERE)
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <Connectors defaultSelected="chat" {...demo} />
    </div>
  )
}
