"use client"

import { Guardrails } from "@/components/dashboard/guardrails"

export default function GuardrailsIncidentsDemo() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <Guardrails defaultTab="incidents" />
    </div>
  )
}
