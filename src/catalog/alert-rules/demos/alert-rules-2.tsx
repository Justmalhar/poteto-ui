"use client"

import { AlertRules } from "@/components/dashboard/alert-rules"
import { RULES, useRules } from "../sample"

export default function AlertRulesNoisy() {
  return (
    <div className="w-full max-w-[760px]">
      <AlertRules defaultOpen="errors" {...useRules(RULES.filter((rule) => rule.id === "errors" || rule.id === "first"))} />
    </div>
  )
}
