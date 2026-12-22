"use client"

import { StatusPage } from "@/components/templates/status-page"

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

export default function StatusPageIncident() {
  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <StatusPage onSubscribe={wait} />
    </div>
  )
}
