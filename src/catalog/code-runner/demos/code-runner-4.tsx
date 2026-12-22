"use client"

import * as React from "react"
import { CodeRunner, type CodeRun } from "@/components/ai/code-runner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const CODE = `n = 27
while True:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    print(n)`

const TAIL = "4\n2\n1\n".repeat(4).trimEnd()

const RUNS: Record<string, CodeRun> = {
  "Time limit": { status: "timeout", code: CODE, limit: "30 s", duration: 30, truncated: { shown: 12, total: 48210 }, output: [{ stream: "out", text: TAIL }] },
  "Memory limit": { status: "memory", code: CODE, limit: "512 MB", duration: 11.4 },
  Starting: { status: "starting", code: CODE },
}

export default function CodeRunnerLimits() {
  const [name, setName] = React.useState("Time limit")
  return (
    <div className="flex w-full max-w-[480px] flex-col items-center gap-4">
      <ToggleGroup aria-label="State" value={[name]} onValueChange={([next]) => next && setName(next)} className="bg-card">
        {Object.keys(RUNS).map((key) => <ToggleGroupItem key={key} value={key} size="sm">{key}</ToggleGroupItem>)}
      </ToggleGroup>
      <CodeRunner
        filename="collatz.py"
        code={CODE}
        run={RUNS[name]}
        onRun={() => setName("Starting")}
        onStop={() => setName("Time limit")}
        onFix={() => setName("Starting")}
        onDownloadOutput={() => {}}
      />
    </div>
  )
}
