"use client"

import * as React from "react"
import { ArtifactPanel, type ArtifactState, type ArtifactVersion } from "@/components/ai/artifact-panel"
import { Slider } from "@/components/ui/slider"

const BROKEN = `export function SeatEstimate({ plan }) {
  const [seats, setSeats] = useState(8)
  const price = plan.tiers.find((tier) => seats <= tier.max).price
  return (
    <Card title="Estimate">
      <Slider min={1} max={50} value={seats} onChange={setSeats} />
      <Total>{seats * price}</Total>
    </Card>
  )
}`

const FIXED = BROKEN.replace("seats <= tier.max).price", "seats <= tier.max)?.price ?? 9")
const REASON = "Cannot read properties of undefined (reading 'price') at SeatEstimate, line 3"

const HISTORY: ArtifactVersion[] = [
  { id: "1", by: "agent", note: "Slider with a flat price", time: "09:12" },
  { id: "2", by: "agent", note: "Price for each seat", time: "09:14" },
  { id: "3", by: "agent", note: "Cheaper seats above 20", time: "09:20", failed: true },
]

function SeatEstimate() {
  const [seats, setSeats] = React.useState(8)
  return (
    <div className="flex min-h-full items-center justify-center bg-stage p-6">
      <div className="w-full max-w-[320px] rounded-lg bg-card p-5">
        <div className="flex items-baseline justify-between text-ui font-medium">
          <span>Seats</span>
          <span className="tabular-nums">{seats}</span>
        </div>
        <Slider className="mt-3" aria-label="Seats" min={1} max={50} value={[seats]} onValueChange={(value) => setSeats(Array.isArray(value) ? value[0] : value)} />
        <p className="mt-5 text-figure tabular-nums">${seats * 12}</p>
        <p className="mt-1 text-caption text-muted-foreground">each month, at $12 a seat</p>
      </div>
    </div>
  )
}

export default function ArtifactPanelFailed() {
  const [versions, setVersions] = React.useState(HISTORY)
  const [version, setVersion] = React.useState("3")
  const [state, setState] = React.useState<ArtifactState>({ type: "failed", reason: REASON })
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const write = (note: string) => {
    const id = String(versions.length + 1)
    setVersions([...versions, { id, by: "agent", note, time: "now" }])
    setVersion(id)
    setState({ type: "writing" })
    timer.current = setTimeout(() => setState({ type: "saved" }), 1800)
  }
  return (
    <div className="h-[460px] w-full max-w-[640px]">
      <ArtifactPanel
        kind="component"
        title="Seat estimate"
        state={state}
        versions={versions}
        version={version}
        onVersionChange={setVersion}
        source={version === "3" ? BROKEN : FIXED}
        filename="seat-estimate.tsx"
        language="tsx"
        onAsk={write}
        onFix={() => write("Fall back to the base price")}
        onStop={() => {
          clearTimeout(timer.current)
          setState({ type: "stopped" })
        }}
        onDownload={() => {}}
      >
        <SeatEstimate />
      </ArtifactPanel>
    </div>
  )
}
