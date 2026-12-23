"use client"

import { Connectors } from "@/components/templates/connectors"
import { APPS, useApps } from "@/catalog/connectors/use-apps"

export default function ConnectorsBroken() {
  const demo = useApps(APPS)
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <Connectors defaultSelected="files" {...demo} />
    </div>
  )
}
