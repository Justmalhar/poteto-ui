"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

export default function ResizableVertical() {
  return (
    <ResizablePanelGroup orientation="vertical" className="h-64 max-w-sm overflow-hidden rounded-lg bg-card shadow-ring">
      <ResizablePanel defaultSize="60%" minSize="30%">
        <div className="flex h-full items-center justify-center p-4 text-ui">Editor</div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="40%" minSize="20%">
        <div className="flex h-full flex-col gap-1 bg-surface p-4 font-mono text-caption text-muted-foreground">
          <span>$ bun test</span>
          <span>12 pass, 0 fail</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
