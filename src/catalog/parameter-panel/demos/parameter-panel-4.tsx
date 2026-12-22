"use client"

import * as React from "react"
import { ParameterPanel, type ParameterValues } from "@/components/ai/parameter-panel"
import { EFFORT, OUTPUT, SEARCH, TEMPERATURE } from "@/catalog/parameter-panel/parameters"

export default function ParameterPanelNarrow() {
  const [values, setValues] = React.useState<ParameterValues>({ output: 32000 })
  return (
    <ParameterPanel
      className="max-w-[300px]"
      parameters={[{ ...TEMPERATURE, locked: "Set by Marta for this project" }, OUTPUT, EFFORT, { ...SEARCH, unavailable: "This model works offline" }]}
      values={values}
      onValuesChange={setValues}
    />
  )
}
