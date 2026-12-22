"use client"

import * as React from "react"
import { WebPreview } from "@/components/ai/web-preview"
import { teaShop } from "@/catalog/web-preview/tea-shop"

const STEPS = ["Waking the server", "Installing packages", "Starting the app"]

export default function WebPreviewAsleep() {
  // -1 is asleep, and one past the last step is live.
  const [step, setStep] = React.useState(-1)
  React.useEffect(() => {
    if (step < 0 || step >= STEPS.length) return
    const id = setTimeout(() => setStep(step + 1), 1100)
    return () => clearTimeout(id)
  }, [step])
  const live = step >= STEPS.length
  return (
    <WebPreview
      className="max-w-[560px]"
      srcDoc={live ? teaShop({ fixed: true }) : undefined}
      address="moss-and-kettle.preview.example"
      status={step < 0 ? "asleep" : live ? "live" : "building"}
      step={STEPS[step]}
      height={320}
      onWake={() => setStep(0)}
    />
  )
}
