"use client"

import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { TrendChart } from "@/components/dashboard/trend-chart"
import { isRegression, previousOf, type ManagedPrompt, type PromptVersion } from "@/components/templates/prompt-versions-data"

const points = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const change = (now: number, before?: number) => (before ? (now - before) / before : undefined)

function PromptVersionsEvals({ prompt, version }: { prompt: ManagedPrompt; version: PromptVersion }) {
  const prev = previousOf(prompt, version)
  const regression = isRegression(prompt, version)
  const label = prev ? `vs v${prev.n}` : undefined

  return (
    <div className="flex flex-col gap-3">
      {regression && prev && (
        <Alert variant="destructive">
          <TriangleAlertIcon aria-hidden />
          <AlertTitle>v{version.n} is a regression</AlertTitle>
          <AlertDescription>
            It scores {points.format((prev.eval.score - version.eval.score) * 100)} points below v{prev.n} on the same 240 cases. Check the diff before you promote it.
          </AlertDescription>
        </Alert>
      )}
      <StatGrid className="@3xl/stats:grid-cols-2">
        <StatCard label="Eval score" value={version.eval.score} format="percent" delta={change(version.eval.score, prev?.eval.score)} deltaLabel={label} className="shadow-ring" />
        <StatCard label="Pass rate" value={version.eval.passRate} format="percent" delta={change(version.eval.passRate, prev?.eval.passRate)} deltaLabel={label} className="shadow-ring" />
        <StatCard
          label="Median latency"
          value={version.eval.latency}
          format="duration"
          delta={change(version.eval.latency, prev?.eval.latency)}
          lowerIsBetter
          deltaLabel={label}
          className="shadow-ring"
        />
        <StatCard
          label="Cost per 1K runs"
          value={version.eval.costPer1k}
          format="currency"
          delta={change(version.eval.costPer1k, prev?.eval.costPer1k)}
          lowerIsBetter
          deltaLabel={label}
          className="shadow-ring"
        />
      </StatGrid>
      <TrendChart
        title="Eval score by version"
        description="Points out of 100 on the checkout-qa suite, 240 graded cases"
        data={prompt.versions.map((v) => ({ label: `v${v.n}`, value: Math.round(v.eval.score * 1000) / 10, color: isRegression(prompt, v) ? "var(--destructive)" : undefined }))}
        seriesLabel="Eval score"
        aggregate="last"
        defaultType="bar"
        format={{ maximumFractionDigits: 1 }}
        className="shadow-ring"
      />
    </div>
  )
}

export { PromptVersionsEvals }
