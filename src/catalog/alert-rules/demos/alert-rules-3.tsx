"use client"

import { AlertRules } from "@/components/dashboard/alert-rules"
import { RULES, useRules } from "../sample"

export default function AlertRulesNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <AlertRules {...useRules(RULES)} />
    </div>
  )
}
