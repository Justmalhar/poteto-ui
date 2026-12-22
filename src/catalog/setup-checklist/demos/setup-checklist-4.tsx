"use client"

import { SetupChecklist } from "@/components/dashboard/setup-checklist"
import { STEPS } from "../sample"

export default function SetupChecklistPill() {
  return (
    <div className="flex w-full max-w-[340px] flex-col gap-3">
      <SetupChecklist defaultCollapsed steps={STEPS} onAction={() => {}} />
      <SetupChecklist defaultCollapsed steps={STEPS.map((step) => (step.id === "know" ? { ...step, status: "failed", reason: "The page asks for a password. Make it public, then try again.", action: "Try again" } : step))} onAction={() => {}} />
      <SetupChecklist steps={STEPS} onAction={() => {}} onRemind={() => {}} onSkip={() => {}} />
    </div>
  )
}
