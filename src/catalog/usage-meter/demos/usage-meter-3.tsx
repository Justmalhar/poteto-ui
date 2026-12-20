"use client"

import { UsageMeter } from "@/components/dashboard/usage-meter"
import { wave } from "@/components/dashboard/stat-card-data"

const categories = [
  { id: "gpu", label: "GPU minutes", value: 3_620 },
  { id: "batch", label: "Batch jobs", value: 1_480 },
  { id: "evals", label: "Eval runs", value: 410 },
]

export default function UsageMeterOver() {
  return (
    <div className="w-full max-w-[520px]">
      <UsageMeter title="Compute minutes" plan="Starter plan" categories={categories} limit={5_000} daily={wave(26, 200, 50, 7, 1).map(Math.round)} resetsOn="Dec 28" mono />
    </div>
  )
}
