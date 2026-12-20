"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

export default function ResizableDefault() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="h-56 max-w-md overflow-hidden rounded-lg bg-card shadow-ring">
      <ResizablePanel defaultSize="50%" minSize="25%">
        <div className="flex h-full flex-col gap-1 p-4">
          <span className="text-caption text-muted-foreground">Chat</span>
          <p className="text-ui">Draft a landing page hero for a note taking app.</p>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="50%" minSize="25%">
        <div className="flex h-full flex-col gap-1 bg-surface p-4">
          <span className="text-caption text-muted-foreground">Canvas</span>
          <p className="text-title font-medium">Think on paper. Find it later.</p>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
