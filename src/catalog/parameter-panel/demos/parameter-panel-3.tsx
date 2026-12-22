"use client"

import * as React from "react"
import { ParameterPanel, type ParameterValues } from "@/components/ai/parameter-panel"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { EFFORT, OUTPUT, SEARCH, TEMPERATURE, TOP_P } from "@/catalog/parameter-panel/parameters"

export default function ParameterPanelCompare() {
  const [sets, setSets] = React.useState<Record<"A" | "B", ParameterValues>>({
    A: { temperature: 0.4, output: 12000 },
    B: { temperature: 1.1, output: 32000, effort: "high" },
  })
  const [shown, setShown] = React.useState<"A" | "B">("B")
  const other = shown === "A" ? "B" : "A"
  return (
    <ParameterPanel
      className="max-w-[420px]"
      title="Support replies"
      parameters={[TEMPERATURE, TOP_P, OUTPUT, EFFORT, SEARCH]}
      values={sets[shown]}
      onValuesChange={(values) => setSets({ ...sets, [shown]: values })}
      compare={{ label: `version ${other}`, values: sets[other] }}
      action={
        <ToggleGroup size="sm" aria-label="Version" value={[shown]} onValueChange={(next) => next[0] && setShown(next[0] as "A" | "B")}>
          <ToggleGroupItem value="A">Version A</ToggleGroupItem>
          <ToggleGroupItem value="B">Version B</ToggleGroupItem>
        </ToggleGroup>
      }
    />
  )
}
