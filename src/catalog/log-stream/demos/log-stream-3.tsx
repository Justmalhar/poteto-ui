"use client"

import * as React from "react"
import { CircleXIcon } from "lucide-react"
import { LogStream, LogStatusBadge, formatLatency } from "@/components/dashboard/log-stream"
import { LOG_SEED } from "@/components/dashboard/log-stream-data"

const failures = LOG_SEED.filter((e) => e.level === "error" || e.status === 429).slice(0, 24)

export default function LogStreamErrors() {
  const [selectedId, setSelectedId] = React.useState<string | null>(failures[0]?.id ?? null)
  const selected = failures.find((e) => e.id === selectedId)
  return (
    <div className="@container w-full max-w-[860px]">
      <div className="grid items-start gap-3 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        <LogStream entries={failures} title="Failed requests" defaultLive={false} onSelect={(e) => setSelectedId(e.id)} selectedId={selectedId} height={320} />
        {selected && (
          <aside aria-live="polite" className="flex flex-col gap-3 rounded-lg bg-card p-4">
            <div className="flex items-center gap-2">
              <LogStatusBadge status={selected.status} />
              <span className="truncate font-mono text-caption text-muted-foreground">{selected.id}</span>
            </div>
            <p className="flex gap-2 text-ui">
              <CircleXIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
              {selected.message}
            </p>
            <dl className="grid grid-cols-2 gap-2 text-caption">
              <div className="rounded-sm bg-wash-faint px-2.5 py-2">
                <dt className="text-muted-foreground">Model</dt>
                <dd className="font-mono font-medium">{selected.model}</dd>
              </div>
              <div className="rounded-sm bg-wash-faint px-2.5 py-2">
                <dt className="text-muted-foreground">Latency</dt>
                <dd className="font-medium tabular-nums">{formatLatency(selected.latency)}</dd>
              </div>
            </dl>
          </aside>
        )}
      </div>
    </div>
  )
}
