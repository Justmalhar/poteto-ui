"use client"

import { QuickstartSection, type QuickstartRunner } from "@/components/sections/quickstart-section"

const failing: QuickstartRunner = async function* () {
  yield { type: "log", line: "POST /v1/chat/completions" }
  await new Promise((resolve) => setTimeout(resolve, 700))
  throw new Error("Could not reach api.poteto.example")
}

export default function QuickstartSectionOffline() {
  return (
    <QuickstartSection
      eyebrow={null}
      title="Connected to your own runner."
      description="This one has no network, so the run ends with what went wrong."
      outcomes={[{ id: "live", label: "Live" }]}
      onRun={failing}
      primaryAction={null}
      secondaryAction={null}
    />
  )
}
