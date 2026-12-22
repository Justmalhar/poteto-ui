"use client"

import * as React from "react"
import { CodeRunner, type CodeRun } from "@/components/ai/code-runner"

const LOAVES = [212, 238, 225, 261, 274, 249, 288, 301, 296, 324, 317, 342]

const CODE = `import csv
from statistics import mean

WEEKS = 8

with open("bakery.csv") as file:
    sold = [int(row["loaves"]) for row in csv.DictReader(file)]

recent = sold[-WEEKS:]
print(f"{WEEKS} weeks, {sum(recent):,} loaves")
print(f"Average {mean(recent):.0f} a week, best {max(recent)}")
plot(recent, title="Loaves sold")
`

// Stands in for the sandbox. It reads WEEKS from the code, so an edit changes the result.
function result(code: string): { run: CodeRun; weeks: number[] } {
  const weeks = LOAVES.slice(-Math.min(LOAVES.length, Math.max(1, Number(/^WEEKS = (\d+)/m.exec(code)?.[1] ?? 8))))
  const total = weeks.reduce((sum, value) => sum + value, 0)
  return {
    weeks,
    run: {
      status: "done",
      code,
      duration: 0.42,
      output: [{ stream: "out", text: `${weeks.length} weeks, ${total.toLocaleString("en-US")} loaves\nAverage ${Math.round(total / weeks.length)} a week, best ${Math.max(...weeks)}` }],
      files: [{ name: "loaves.csv", size: "1 KB", href: `data:text/csv,loaves%0A${weeks.join("%0A")}` }],
    },
  }
}

export default function CodeRunnerChart() {
  const [code, setCode] = React.useState(CODE)
  const [{ run, weeks }, setResult] = React.useState(() => result(CODE))
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <CodeRunner
      className="max-w-[600px]"
      filename="loaves.py"
      code={code}
      onCodeChange={setCode}
      run={run}
      onRun={(next) => {
        setResult({ weeks, run: { status: "running", code: next } })
        timer.current = setTimeout(() => setResult(result(next)), 1100)
      }}
      onStop={() => {
        clearTimeout(timer.current)
        setResult({ weeks: [], run: { status: "stopped", code: run.code } })
      }}
    >
      {weeks.length > 0 && (
        <figure className="flex flex-col gap-2">
          <figcaption className="text-caption font-medium text-ink-3">Loaves sold</figcaption>
          <div role="img" aria-label={`Bar chart, ${weeks.join(", ")}`} className="flex h-28 items-end gap-1.5">
            {weeks.map((value, index) => (
              <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-meta text-ink-3 tabular-nums">
                {value}
                <div className="w-full rounded-xs bg-chart-1" style={{ height: `${(value / 342) * 88}px` }} />
              </div>
            ))}
          </div>
        </figure>
      )}
    </CodeRunner>
  )
}
