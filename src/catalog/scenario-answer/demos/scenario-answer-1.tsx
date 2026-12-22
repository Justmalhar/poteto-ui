"use client"

import * as React from "react"
import { ScenarioAnswer, type ScenarioPreset } from "@/components/generative/scenario-answer"
import { cautiousYear, forecastRevenue, revenueScenario } from "@/components/generative/scenario-answer-data"

const moreSignups = { signups: 80, churn: 0.032, price: 58, rise: 0.05 }

export default function ScenarioAnswerRevenue() {
  const [scenarios, setScenarios] = React.useState<ScenarioPreset[]>([{ id: "cautious", name: "Cautious", values: cautiousYear }])
  const [explanation, setExplanation] = React.useState<string>()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Here is next year with 80 new customers a month instead of 60. Two of the inputs are my guesses, so move them if you know better.</p>
      <ScenarioAnswer
        data={revenueScenario}
        calculate={forecastRevenue}
        defaultScenario={{ values: moreSignups, forecast: forecastRevenue(moreSignups) }}
        scenarios={scenarios}
        onSave={(values) => setScenarios([...scenarios, { id: `saved-${scenarios.length}`, name: `Scenario ${scenarios.length + 1}`, values }])}
        onExplain={(values) =>
          setExplanation(
            `New customers matter most here. At ${values.signups} a month you replace the people who leave and still grow. A customer who joins in January pays for twelve months, so early changes count more than late ones.`
          )
        }
        explanation={explanation}
      />
    </div>
  )
}
