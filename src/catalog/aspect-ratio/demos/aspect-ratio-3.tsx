"use client"

import { useEffect, useState } from "react"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Skeleton } from "@/components/ui/skeleton"

export default function AspectRatioGenerating() {
  const [percent, setPercent] = useState(12)
  useEffect(() => {
    const id = setInterval(() => setPercent((p) => (p >= 96 ? 12 : p + 7)), 600)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="w-full max-w-xs">
      <AspectRatio ratio={1} className="overflow-hidden rounded-lg">
        <Skeleton className="size-full rounded-none" />
        <span className="glass absolute top-3 right-3 rounded-full px-2 py-0.5 text-meta font-medium tabular-nums shadow-ring">
          {percent}%
        </span>
      </AspectRatio>
      <p className="mt-2 text-caption text-muted-foreground">A lighthouse at dusk, risograph style</p>
    </div>
  )
}
