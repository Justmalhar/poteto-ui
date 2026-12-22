"use client"

import { JsonViewer } from "@/components/ai/json-viewer"

const CITIES = ["Porto", "Lyon", "Gdansk", "Turin", "Ghent", "Leeds", "Split", "Graz"]
const STATES = ["on time", "late", "at the border", "delivered"]

const SHIPMENTS = {
  exported: "2026-10-14T09:12:00Z",
  shipments: Array.from({ length: 1200 }, (_, index) => ({
    id: `shp_${10400 + index}`,
    from: CITIES[(index * 5) % CITIES.length],
    to: CITIES[(index * 3 + 1) % CITIES.length],
    pallets: 2 + ((index * 7) % 18),
    state: STATES[(index * 11 + Math.floor(index / 7)) % STATES.length],
  })),
}

export default function JsonLarge() {
  return (
    <div className="w-full max-w-[360px] rounded-xl bg-card p-3">
      <JsonViewer title="shipments.json" value={SHIPMENTS} pageSize={100} />
    </div>
  )
}
