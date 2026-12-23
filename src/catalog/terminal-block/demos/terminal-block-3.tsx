"use client"

import * as React from "react"
import { TerminalBlock, type TerminalLine, type TerminalStatus } from "@/components/ai/terminal-block"

const PUBLISH: TerminalLine[] = ["npm notice package: @halden/invoices@2.4.0", "npm notice 38 files, 61.2 kB", { text: "npm notice This account asks for a one-time code", tone: "muted" }]
const DEV: TerminalLine[] = ["ready on http://localhost:5173", { text: "watching 412 files", tone: "muted" }]

export default function TerminalBlockWaiting() {
  const [publish, setPublish] = React.useState<TerminalStatus>("waiting")
  const [clean, setClean] = React.useState<{ status: TerminalStatus; lines: TerminalLine[] }>({ status: "waiting", lines: ["14 build folders, 2.3 GB"] })
  const [dev, setDev] = React.useState<TerminalStatus | "stopping">("running")

  React.useEffect(() => {
    if (publish !== "running") return
    const timer = setTimeout(() => setPublish("ok"), 1400)
    return () => clearTimeout(timer)
  }, [publish])

  React.useEffect(() => {
    if (dev !== "stopping") return
    const timer = setTimeout(() => setDev("stopped"), 900)
    return () => clearTimeout(timer)
  }, [dev])

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <TerminalBlock
        command="npm publish"
        status={publish}
        lines={publish === "ok" ? [...PUBLISH, "+ @halden/invoices@2.4.0"] : PUBLISH}
        duration={12.4}
        prompt="Enter the code from your authenticator app:"
        secret
        onInput={() => setPublish("running")}
        onStop={() => setPublish("stopped")}
      />
      <TerminalBlock
        command="rm-builds --all"
        status={clean.status}
        lines={clean.lines}
        prompt="Delete all 14 folders?"
        answers={["Yes", "No"]}
        onInput={(answer) => setClean({ status: "ok", lines: ["14 build folders, 2.3 GB", answer === "Yes" ? "Deleted 14 folders" : "Nothing was deleted"] })}
      />
      <TerminalBlock command="npm run dev" status={dev === "stopping" ? "running" : dev} stopping={dev === "stopping"} lines={dev === "stopped" ? [...DEV, { text: "^C", tone: "muted" }] : DEV} onStop={() => setDev("stopping")} />
    </div>
  )
}
