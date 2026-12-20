"use client"

import { Guardrails } from "@/components/dashboard/guardrails"
import { SAMPLE_PROMPTS } from "@/components/dashboard/guardrails-data"

export default function GuardrailsConsoleDemo() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <Guardrails defaultTab="console" defaultPrompt={SAMPLE_PROMPTS[0]} />
    </div>
  )
}
