"use client"

import { ScenarioAnswer, type ScenarioValues } from "@/components/generative/scenario-answer"
import { forecastSupport, supportScenario } from "@/components/generative/scenario-answer-data"

const askServer = (values: ScenarioValues) =>
  new Promise<ReturnType<typeof forecastSupport>>((resolve) => setTimeout(() => resolve(forecastSupport(values)), 700))

export default function ScenarioAnswerServer() {
  return (
    <div className="w-full max-w-xl rounded-xl bg-card p-3 @md:p-5">
      <ScenarioAnswer data={supportScenario} calculate={askServer} />
    </div>
  )
}
