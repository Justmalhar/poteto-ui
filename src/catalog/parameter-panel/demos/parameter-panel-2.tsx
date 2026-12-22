"use client"

import * as React from "react"
import { ModelPicker } from "@/components/ai/model-picker"
import { ParameterPanel, type Parameter, type ParameterConflict, type ParameterValues } from "@/components/ai/parameter-panel"
import { OUTPUT, SEARCH, TEMPERATURE, THINKING, TOP_P } from "@/catalog/parameter-panel/parameters"

const MODELS = [
  { id: "deep", name: "Atlas Deep" },
  { id: "swift", name: "Atlas Swift" },
]

export default function ParameterPanelLimits() {
  const [model, setModel] = React.useState("deep")
  const [values, setValues] = React.useState<ParameterValues>({ output: 16000, thinking: 24000, search: false })
  const deep = model === "deep"
  const parameters: Parameter[] = [
    { ...TEMPERATURE, unavailable: deep ? "Atlas Deep sets this itself" : undefined },
    TOP_P,
    OUTPUT,
    { ...THINKING, unavailable: deep ? undefined : "Atlas Swift does not think first" },
    { ...SEARCH, locked: "Turned off by your workspace" },
  ]
  const output = Number(values.output ?? OUTPUT.default)
  const thinking = Number(values.thinking ?? THINKING.default)
  const conflicts: ParameterConflict[] =
    deep && thinking >= output
      ? [
          {
            ids: ["output", "thinking"],
            message: "Thinking leaves no room for the answer.",
            fix: thinking + 8000 <= 64000 ? { label: `Raise output to ${(thinking + 8000).toLocaleString("en-US")}`, values: { output: thinking + 8000 } } : { label: "Cut thinking to 32,000", values: { thinking: 32000, output: 40000 } },
          },
        ]
      : []
  return (
    <ParameterPanel
      className="max-w-[420px]"
      parameters={parameters}
      values={values}
      onValuesChange={setValues}
      conflicts={conflicts}
      action={<ModelPicker models={MODELS} value={model} onValueChange={setModel} side="bottom" align="end" />}
    />
  )
}
