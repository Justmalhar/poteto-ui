"use client"

import { AlertRules } from "@/components/dashboard/alert-rules"
import { useRules } from "../sample"

export default function AlertRulesFirst() {
  return (
    <div className="w-full max-w-[760px]">
      <AlertRules {...useRules([])} />
    </div>
  )
}
