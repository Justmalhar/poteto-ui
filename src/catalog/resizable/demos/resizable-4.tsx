"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

const history = ["Landing page copy", "Pricing analysis", "Kyoto trip", "SQL churn cohort"]

export default function ResizableWorkspace() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="h-72 max-w-2xl overflow-hidden rounded-xl bg-stage shadow-ring">
      <ResizablePanel defaultSize="24%" minSize="16%" collapsible collapsedSize="0%">
        <div className="flex h-full flex-col gap-px p-2">
          {history.map((chat, i) => (
            <div key={chat} data-active={i === 0 || undefined} className="flex h-8 items-center rounded-sm px-2.5 text-ui text-ink-64 data-active:bg-card data-active:text-foreground data-active:shadow-ring">
              <span className="truncate">{chat}</span>
            </div>
          ))}
        </div>
      </ResizablePanel>
      <ResizableHandle className="bg-transparent" />
      <ResizablePanel defaultSize="40%" minSize="28%">
        <div className="flex h-full flex-col justify-end gap-3 bg-card p-4">
          <p className="max-w-[85%] self-end rounded-lg bg-wash px-3.5 py-2 text-ui">Make the headline punchier.</p>
          <p className="text-ui">Updated the hero on the canvas. Two options to compare.</p>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="36%" minSize="24%">
        <div className="flex h-full flex-col gap-2 bg-card p-4">
          <span className="text-caption text-muted-foreground">Canvas</span>
          <p className="text-title font-medium">Your notes, already organised.</p>
          <p className="text-ui text-muted-foreground">Write freely. We sort it out.</p>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
