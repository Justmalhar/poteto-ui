"use client"

import { AlertRules } from "@/components/dashboard/alert-rules"
import { RULES, useRules } from "../sample"

export default function AlertRulesOverview() {
  return (
    <div className="w-full max-w-[760px]">
      <AlertRules defaultOpen="spend" {...useRules(RULES)} />
    </div>
  )
}
