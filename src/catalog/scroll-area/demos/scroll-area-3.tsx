"use client"

import { ScrollArea } from "@/components/ui/scroll-area"

const lines = Array.from({ length: 24 }, (_, i) => `[${String(i + 1).padStart(2, "0")}] tool:search query="pricing ${i + 1}" 200 OK`)

function Log({ fade }: { fade: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <span className="text-caption text-muted-foreground">{fade ? "fade (default)" : "fade={false}"}</span>
      <ScrollArea fade={fade} className="h-48 rounded-md bg-card shadow-ring">
        <pre className="p-3 font-mono text-meta leading-5 text-muted-foreground">{lines.join("\n")}</pre>
      </ScrollArea>
    </div>
  )
}

export default function ScrollAreaFade() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 sm:flex-row">
      <Log fade />
      <Log fade={false} />
    </div>
  )
}
