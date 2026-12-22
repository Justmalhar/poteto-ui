"use client"

import { ScenarioAnswer } from "@/components/generative/scenario-answer"
import { forecastRevenue, revenueScenario } from "@/components/generative/scenario-answer-data"

const bold = { signups: 130, churn: 0.012, price: 58, rise: 0.05 }

export default function ScenarioAnswerOutside() {
  return (
    <div className="w-full max-w-2xl rounded-xl bg-card p-3 @md:p-5">
      <ScenarioAnswer data={revenueScenario} calculate={forecastRevenue} defaultScenario={{ values: bold, forecast: forecastRevenue(bold) }} />
    </div>
  )
}
