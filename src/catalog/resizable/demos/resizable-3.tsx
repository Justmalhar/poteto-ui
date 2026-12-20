"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

export default function ResizableWithHandle() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="h-48 max-w-md overflow-hidden rounded-lg bg-card shadow-ring">
      <ResizablePanel defaultSize="35%" minSize="20%" maxSize="60%">
        <div className="flex h-full items-center justify-center p-4 text-ui text-muted-foreground">Min 20%, max 60%</div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="65%">
        <div className="flex h-full items-center justify-center p-4 text-ui">Drag the grip</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
