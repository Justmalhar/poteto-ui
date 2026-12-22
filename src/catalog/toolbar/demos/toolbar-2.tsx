"use client"

import * as React from "react"
import { BookmarkIcon, CopyIcon, DownloadIcon, FlagIcon, RefreshCwIcon, ShareIcon, Volume2Icon } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/ui/toolbar"

export default function ToolbarOverflow() {
  const [width, setWidth] = React.useState(260)
  const [saved, setSaved] = React.useState(true)
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-4">
      <div className="rounded-lg bg-card p-3 shadow-ring" style={{ width, maxWidth: "100%" }}>
        <p className="px-1 pb-3 text-prose">Three of the nine contracts renew before March.</p>
        <Toolbar aria-label="Reply actions">
          <ToolbarGroup aria-label="Reply">
            <ToolbarButton label="Copy" icon={<CopyIcon aria-hidden />} priority={3} />
            <ToolbarButton label="Try again" icon={<RefreshCwIcon aria-hidden />} priority={2} />
            <ToolbarButton label="Read aloud" icon={<Volume2Icon aria-hidden />} />
          </ToolbarGroup>
          <ToolbarGroup aria-label="Keep">
            <ToolbarButton label="Save" icon={<BookmarkIcon aria-hidden />} priority={1} pressed={saved} onClick={() => setSaved(!saved)} />
            <ToolbarButton label="Share" icon={<ShareIcon aria-hidden />} />
            <ToolbarButton label="Export as PDF" icon={<DownloadIcon aria-hidden />} disabled disabledReason="Wait for the reply to finish" />
          </ToolbarGroup>
          <ToolbarGroup aria-label="Feedback">
            <ToolbarButton label="Report" icon={<FlagIcon aria-hidden />} />
          </ToolbarGroup>
        </Toolbar>
      </div>
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-ui text-muted-foreground">Width</span>
        <Slider aria-label="Width" min={140} max={360} value={width} onValueChange={(next) => setWidth(next as number)} />
      </div>
    </div>
  )
}
