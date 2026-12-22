"use client"

import { StatusPage } from "@/components/templates/status-page"
import { HEALTHY, UPTIME } from "@/components/templates/status-page-data"

// A page that says everything works cannot show trouble today.
const CLEAR = UPTIME.map((service) => ({
  ...service,
  days: service.days.map((day, index, all) => (index === all.length - 1 ? { date: day.date, status: "operational" as const } : day)),
}))

export default function StatusPageHealthy() {
  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <StatusPage incidents={[]} services={HEALTHY} uptime={CLEAR}onSubscribe={() => Promise.reject(new Error("Sign up is not working. Try again in a minute."))} />
    </div>
  )
}
