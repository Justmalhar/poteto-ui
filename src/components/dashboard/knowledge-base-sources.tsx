"use client"

import * as React from "react"
import { BookOpenIcon, CircleAlertIcon, CloudUploadIcon, GitBranchIcon, GlobeIcon, HardDriveIcon, RefreshCwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { STORAGE, type Connector } from "@/components/dashboard/knowledge-base-data"

const CONNECTOR_ICON: Record<Connector["id"], React.ComponentType<{ className?: string }>> = {
  notion: BookOpenIcon,
  drive: HardDriveIcon,
  github: GitBranchIcon,
  website: GlobeIcon,
}

function Dropzone({ uploads, onFiles, onCancel }: { uploads: ComposerAttachment[]; onFiles: (files: File[]) => void; onCancel: (id: string) => void }) {
  const [over, setOver] = React.useState(false)
  return (
    <div className="flex flex-col gap-3">
      <label
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          onFiles(Array.from(e.dataTransfer.files))
        }}
        className="flex cursor-pointer flex-col items-center gap-2 rounded-md bg-wash-faint px-4 py-6 text-center shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-[160ms] hover:bg-wash has-focus-visible:shadow-focus data-over:bg-wash-firm data-over:shadow-[inset_0_0_0_1px_var(--ring)] motion-reduce:transition-none"
      >
        <CloudUploadIcon aria-hidden className="size-5 text-ink-3" />
        <span className="text-ui font-medium">
          Drop files or <span className="underline underline-offset-2">browse</span>
        </span>
        <span className="text-caption text-balance text-muted-foreground">PDF, DOCX, Markdown, HTML or CSV, up to 50 MB</span>
        <input
          type="file"
          multiple
          className="sr-only"
          accept=".pdf,.docx,.md,.txt,.html,.csv"
          onChange={(e) => {
            onFiles(Array.from(e.target.files ?? []))
            e.target.value = ""
          }}
        />
      </label>
      <Attachments items={uploads} onRemove={onCancel} />
    </div>
  )
}

function ConnectorRow({ c, onSync }: { c: Connector; onSync: (id: Connector["id"]) => void }) {
  const Icon = CONNECTOR_ICON[c.id]
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-wash">
        <Icon aria-hidden className="size-4 text-ink-3" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-ui font-medium">{c.name}</span>
        <span className="truncate text-caption text-muted-foreground">
          {c.state === "error" ? <span className="text-destructive">{c.error}</span> : c.state === "syncing" ? <span className="@lg:hidden">Syncing now</span> : null}
          {c.state !== "error" && <span className={c.state === "syncing" ? "hidden @lg:inline" : undefined}>{c.detail}</span>}
        </span>
      </span>
      <span className="hidden shrink-0 flex-col items-end text-caption @lg:flex">
        <span className="flex items-center gap-1.5">
          {c.state === "syncing" ? (
            <Spinner aria-hidden className="size-3" />
          ) : c.state === "error" ? (
            <CircleAlertIcon aria-hidden className="size-3 text-destructive" />
          ) : (
            <span aria-hidden className="size-1.5 rounded-full bg-ok" />
          )}
          {c.state === "syncing" ? "Syncing" : c.state === "error" ? "Sync failed" : "Synced"}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {c.items.toLocaleString("en-US")} items, {c.lastSync.toLowerCase()}
        </span>
      </span>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={c.state === "error" ? `Retry ${c.name} sync` : `Sync ${c.name} now`}
        disabled={c.state === "syncing"}
        onClick={() => onSync(c.id)}
        className="text-ink-3 hover:text-foreground"
      >
        <RefreshCwIcon aria-hidden className={cn(c.state === "syncing" && "animate-spin motion-reduce:animate-none")} />
      </Button>
    </li>
  )
}

function SourcesPanel({
  connectors,
  uploads,
  onFiles,
  onCancel,
  onSync,
}: {
  connectors: Connector[]
  uploads: ComposerAttachment[]
  onFiles: (files: File[]) => void
  onCancel: (id: string) => void
  onSync: (id: Connector["id"]) => void
}) {
  return (
    <DashboardPanel title="Sources" description="Upload files or keep a connected source in sync">
      <div className="grid gap-4 @2xl/panel:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Dropzone uploads={uploads} onFiles={onFiles} onCancel={onCancel} />
        <ul aria-label="Connected sources" className="-my-2.5 flex flex-col divide-y divide-border">
          {connectors.map((c) => (
            <ConnectorRow key={c.id} c={c} onSync={onSync} />
          ))}
        </ul>
      </div>
    </DashboardPanel>
  )
}

function StoragePanel({ extraGb }: { extraGb: number }) {
  const segments = STORAGE.segments.map((s, i) => (i === 0 ? { ...s, gb: s.gb + extraGb } : s))
  const used = segments.reduce((s, x) => s + x.gb, 0)
  return (
    <DashboardPanel title="Storage" description="Vector index and source files">
      <div className="flex items-baseline gap-1.5">
        <span className="text-figure font-medium tabular-nums">{used.toFixed(2)}</span>
        <span className="text-label text-muted-foreground">GB of {STORAGE.limitGb} GB</span>
      </div>
      <div
        role="meter"
        aria-label="Storage used"
        aria-valuemin={0}
        aria-valuemax={STORAGE.limitGb}
        aria-valuenow={Number(used.toFixed(2))}
        aria-valuetext={`${used.toFixed(2)} GB of ${STORAGE.limitGb} GB`}
        className="h-2 rounded-full bg-track"
      >
        <div
          className="flex h-full gap-0.5 overflow-hidden rounded-full transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none"
          style={{ width: `${(used / STORAGE.limitGb) * 100}%` }}
        >
          {segments.map((s, i) => (
            <span
              key={s.label}
              className="h-full basis-0 transition-[flex-grow] duration-[420ms] ease-out-soft motion-reduce:transition-none"
              style={{ flexGrow: s.gb, background: `var(--chart-${i + 1})` }}
            />
          ))}
        </div>
      </div>
      <ul className="flex flex-col gap-1.5 text-caption">
        {segments.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: `var(--chart-${i + 1})` }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.label}</span>
            <span className="tabular-nums">{s.gb.toFixed(2)} GB</span>
          </li>
        ))}
      </ul>
      <dl className="mt-auto grid gap-1.5 pt-3 text-caption shadow-[inset_0_1px_0_var(--border)]">
        {[
          ["Embedding model", "poteto-embed"],
          ["Dimensions", "1,536"],
          ["Chunk size", "800 tokens, 120 overlap"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="truncate">{v}</dd>
          </div>
        ))}
      </dl>
    </DashboardPanel>
  )
}

export { SourcesPanel, StoragePanel }
