"use client"

import * as React from "react"
import { CodeRunner, type CodeRun } from "@/components/ai/code-runner"

const BROKEN = `orders = [
    {"id": 1041, "total": "18.50"},
    {"id": 1042, "total": "24.00"},
    {"id": 1043, "total": None},
]

revenue = sum(float(o["total"]) for o in orders)
print(f"Revenue {revenue:.2f}")`

const FIXED = BROKEN.replace(`for o in orders)`, `for o in orders if o["total"])`)

const FAILED: CodeRun = {
  status: "error",
  code: BROKEN,
  exitCode: 1,
  duration: 0.08,
  errorLine: 7,
  output: [{ stream: "err", text: `Traceback (most recent call last):\n  File "revenue.py", line 7, in <module>\nTypeError: float() argument must be a string or a real number, not 'NoneType'` }],
}

export default function CodeRunnerFix() {
  const [code, setCode] = React.useState(BROKEN)
  const [run, setRun] = React.useState<CodeRun>(FAILED)

  // Stands in for the sandbox.
  React.useEffect(() => {
    if (run.status !== "running") return
    const id = setTimeout(() => setRun(run.code.includes(`if o["total"]`) ? { status: "done", code: run.code, duration: 0.07, output: [{ stream: "out", text: "Revenue 42.50" }] } : { ...FAILED, code: run.code }), 900)
    return () => clearTimeout(id)
  }, [run])

  return (
    <CodeRunner
      className="max-w-[560px]"
      filename="revenue.py"
      code={code}
      onCodeChange={setCode}
      run={run}
      onRun={(next) => setRun({ status: "running", code: next })}
      onStop={() => setRun({ status: "stopped", code: run.code })}
      onFix={() => {
        setCode(FIXED)
        setRun({ status: "running", code: FIXED })
      }}
    />
  )
}
