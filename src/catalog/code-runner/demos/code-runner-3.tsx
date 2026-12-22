"use client"

import * as React from "react"
import { CodeRunner, type CodeRun } from "@/components/ai/code-runner"

const CODE = `flour = float(input("Flour in grams: "))
print(f"Water  {flour * 0.72:.0f} g")
print(f"Salt   {flour * 0.02:.0f} g")
print(f"Levain {flour * 0.20:.0f} g")`

const WAITING: CodeRun = { status: "input", code: CODE, prompt: "Flour in grams:" }

export default function CodeRunnerInput() {
  const [run, setRun] = React.useState<CodeRun>(WAITING)
  return (
    <CodeRunner
      className="max-w-[440px]"
      filename="dough.py"
      code={CODE}
      run={run}
      onRun={() => setRun(WAITING)}
      onStop={() => setRun({ status: "stopped", code: CODE })}
      onInput={(value) => {
        const flour = Number(value)
        const asked = { stream: "out" as const, text: `Flour in grams: ${value}\n` }
        setRun(
          value.trim() && Number.isFinite(flour)
            ? { status: "done", code: CODE, duration: 0.05, output: [asked, { stream: "out", text: `Water  ${(flour * 0.72).toFixed(0)} g\nSalt   ${(flour * 0.02).toFixed(0)} g\nLevain ${(flour * 0.2).toFixed(0)} g` }] }
            : { status: "error", code: CODE, exitCode: 1, errorLine: 1, duration: 0.05, output: [asked, { stream: "err", text: `ValueError: could not convert string to float: '${value}'` }] }
        )
      }}
    />
  )
}
