"use client"

import { UsageMeter } from "@/components/dashboard/usage-meter"
import { wave } from "@/components/dashboard/stat-card-data"

const categories = [
  { id: "chat", label: "Chat completions", value: 212.4 },
  { id: "embed", label: "Embeddings", value: 96.15 },
  { id: "tools", label: "Tool calls", value: 58.9 },
  { id: "images", label: "Image generation", value: 41.2 },
]

export default function UsageMeterHealthy() {
  return (
    <div className="w-full max-w-[520px]">
      <UsageMeter
        title="Monthly spend"
        plan="Team plan"
        categories={categories}
        limit={1000}
        format="currency"
        daily={wave(20, 20, 6, 2, 0.2)}
        resetsOn="Jan 1"
      />
    </div>
  )
}
