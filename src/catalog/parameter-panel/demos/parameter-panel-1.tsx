"use client"

import * as React from "react"
import { ParameterPanel, type ParameterValues } from "@/components/ai/parameter-panel"
import { EFFORT, OUTPUT, PRESETS, SEARCH, TEMPERATURE, TOP_P } from "@/catalog/parameter-panel/parameters"

export default function ParameterPanelPresets() {
  const [values, setValues] = React.useState<ParameterValues>({ temperature: 0.35, effort: "high", output: 24000 })
  return <ParameterPanel className="max-w-[420px]" parameters={[TEMPERATURE, TOP_P, OUTPUT, EFFORT, SEARCH]} values={values} onValuesChange={setValues} presets={PRESETS} />
}
