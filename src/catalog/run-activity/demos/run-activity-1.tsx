"use client"

import { FileTextIcon, GlobeIcon, RotateCcwIcon, SearchIcon, TableIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RunActivity, type RunActivityItem } from "@/components/ai/run-activity"
import { usePlayhead } from "@/components/ai/tool-call"

type Scripted = { at: number; end?: number; item: RunActivityItem }

const SCRIPT: Scripted[] = [
  { at: 300, item: { type: "note", text: "I will check the pricing pages first, then compare against our usage export." } },
  { at: 900, end: 2000, item: { type: "tool", name: "Search the web", detail: "vector database pricing 2026", icon: <SearchIcon />, duration: 1.1 } },
  { at: 2100, end: 3300, item: { type: "tool", name: "Fetch page", detail: "pinecone.io/pricing", icon: <GlobeIcon />, duration: 1.2 } },
  { at: 3400, end: 4300, item: { type: "tool", name: "Fetch page", detail: "turbopuffer.com/pricing", icon: <GlobeIcon />, duration: 0.9 } },
  { at: 4400, item: { type: "note", text: "Both bill on storage and queries. Our export has the query counts." } },
  { at: 4900, end: 5600, item: { type: "tool", name: "Read file", detail: "usage-november.csv", icon: <FileTextIcon />, duration: 0.7 } },
  { at: 5700, end: 6900, item: { type: "tool", name: "Run analysis", detail: "monthly cost at 14M queries", icon: <TableIcon />, duration: 1.2 } },
]
const END = 7300

export default function RunActivityLive() {
  const { t, done, replay } = usePlayhead(END + 200)
  const items = SCRIPT.filter((step) => t >= step.at).map(({ end, item }) =>
    item.type === "tool" ? { ...item, status: end !== undefined && t < end ? ("running" as const) : ("done" as const) } : item
  )
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <RunActivity status={done ? "done" : "running"} duration={42} items={items}>
        {done && (
          <p className="text-prose font-normal text-foreground">
            At 14M queries a month, Turbopuffer comes to about $310 and Pinecone to about $540. Storage is close; the gap is query pricing.
          </p>
        )}
      </RunActivity>
      <Button variant="secondary" size="sm" className="self-start" onClick={replay}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
