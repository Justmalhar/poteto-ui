"use client"

import * as React from "react"
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import { Banner } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

type Phase = "fine" | "down" | "checking" | "back"

export default function BannerOutage() {
  const [phase, setPhase] = React.useState<Phase>("fine")
  React.useEffect(() => {
    if (phase !== "checking") return
    const timer = setTimeout(() => setPhase("back"), 1600)
    return () => clearTimeout(timer)
  }, [phase])
  const back = phase === "back"

  return (
    <div className="flex h-[260px] w-full max-w-[640px] flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      {/* Mounted only once it starts, which is when a screen reader has to hear it. */}
      {phase !== "fine" && (
        <Banner
          key={back ? "back" : "down"}
          label="Service status"
          announce={back ? "status" : "alert"}
          variant={back ? "ok" : "destructive"}
          icon={back ? <CircleCheckIcon /> : <TriangleAlertIcon />}
          title={back ? "Search is back." : "Web search stopped working."}
          action={back ? undefined : <Button size="xs" variant="secondary" loading={phase === "checking"} onClick={() => setPhase("checking")}>Check again</Button>}
          onDismiss={back ? () => setPhase("fine") : undefined}
        >
          {back ? "The paused research run has continued." : "Answers use saved pages for now."}
        </Banner>
      )}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="max-w-[300px] text-prose text-pretty">{phase === "fine" ? "Everything works. Start an outage to see it arrive." : back ? "Sorted. Close the banner to start over." : "The page keeps working under the banner."}</p>
        {phase === "fine" && <Button variant="secondary" onClick={() => setPhase("down")}>Start an outage</Button>}
      </div>
    </div>
  )
}
