"use client"

import { Connectors } from "@/components/templates/connectors"
import { APPS, useApps } from "@/catalog/connectors/use-apps"

export default function ConnectorsPhone() {
  const demo = useApps(APPS)
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <Connectors {...demo} />
      </div>
    </div>
  )
}
