"use client"

import * as React from "react"
import { SetupChecklist, type SetupStep } from "@/components/dashboard/setup-checklist"
import { STEPS } from "../sample"

const FAILED: SetupStep = { ...STEPS[2], status: "failed", action: "Try again", reason: "help.northwindcare.com asks for a password, so nothing could be read. Make it public, or add our reader to your allow list." }

export default function SetupChecklistFailed() {
  const [step, setStep] = React.useState(FAILED)
  return (
    <div className="w-full max-w-[560px]">
      <SetupChecklist
        steps={[...STEPS.slice(0, 2), step, STEPS[3], STEPS[4]]}
        onAction={(id) => {
          if (id !== "know") return
          setStep({ ...step, status: "checking", proof: "Trying the first page" })
          setTimeout(() => setStep(FAILED), 1800)
        }}
        onRemind={() => {}}
      />
    </div>
  )
}
