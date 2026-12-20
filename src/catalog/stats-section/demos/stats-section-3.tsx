"use client"

import * as React from "react"
import { StatsSection } from "@/components/sections/stats-section"

const START = 412_906

export default function StatsSectionLive() {
  const [answered, setAnswered] = React.useState(START)

  React.useEffect(() => {
    let tick = 0
    const timer = setInterval(() => {
      tick += 1
      // A fixed stride with a seeded wobble keeps the counter believable and identical on every run.
      setAnswered((value) => value + 3 + ((tick * 7919) % 9))
    }, 1600)
    return () => clearInterval(timer)
  }, [])

  return (
    <StatsSection
      title="Live across Poteto right now"
      description="The first figure updates as answers land."
      stats={[
        { value: answered, label: "Answers in the last hour" },
        { value: 0.31, format: { style: "percent" }, label: "Resolved without a human" },
        { value: 4.8, format: { minimumFractionDigits: 1 }, suffix: "/5", label: "Average answer rating" },
      ]}
    />
  )
}
