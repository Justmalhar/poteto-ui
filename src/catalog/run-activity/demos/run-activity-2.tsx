import { FileCodeIcon, SearchCodeIcon, TerminalIcon } from "lucide-react"
import { RunActivity } from "@/components/ai/run-activity"

export default function RunActivityCollapsed() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <RunActivity
        duration={42}
        items={[
          { type: "note", text: "The flaky test only fails in CI, so I will look for shared state between workers." },
          { type: "tool", name: "Search code", detail: "mkdtemp|tmpdir", icon: <SearchCodeIcon />, duration: 0.6 },
          { type: "tool", name: "Read file", detail: "tests/export.test.ts", icon: <FileCodeIcon />, duration: 0.3 },
          { type: "tool", name: "Run command", detail: "bun test --parallel", icon: <TerminalIcon />, status: "error", duration: 8.2 },
          { type: "note", text: "Two workers write to /tmp/export.csv. Giving each test its own directory." },
          { type: "tool", name: "Edit file", detail: "tests/export.test.ts", icon: <FileCodeIcon />, duration: 0.4 },
          { type: "tool", name: "Run command", detail: "bun test --parallel", icon: <TerminalIcon />, duration: 7.9 },
        ]}
      >
        <p className="text-prose font-normal text-foreground">
          Fixed. The export test wrote to a fixed path in /tmp, so parallel workers overwrote each other. Each test now gets its own directory from mkdtemp, and the suite passes in parallel.
        </p>
      </RunActivity>
    </div>
  )
}
