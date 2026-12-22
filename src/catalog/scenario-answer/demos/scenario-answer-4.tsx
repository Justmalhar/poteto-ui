"use client"

import { ScenarioAnswer, type ScenarioData } from "@/components/generative/scenario-answer"
import { forecastRevenue, revenueScenario } from "@/components/generative/scenario-answer-data"

const [signups, churn, price, rise] = revenueScenario.inputs
const data: ScenarioData = { ...revenueScenario, inputs: [signups, churn] }

export default function ScenarioAnswerNarrow() {
  return (
    <div className="w-full max-w-sm rounded-xl bg-card p-3">
      <ScenarioAnswer data={data} calculate={(values) => forecastRevenue({ [price.id]: price.value, [rise.id]: rise.value, ...values })} />
    </div>
  )
}
