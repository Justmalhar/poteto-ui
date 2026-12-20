import type { BreakdownItem } from "@/components/dashboard/compact-breakdown"

type BreakdownPeriod = "7d" | "30d" | "90d"

const SPEND_BY_MODEL: Record<BreakdownPeriod, BreakdownItem[]> = {
  "7d": [
    { id: "large", label: "Large reasoning", value: 412.3 },
    { id: "fast", label: "Fast chat", value: 268.9 },
    { id: "embed", label: "Embeddings", value: 61.4 },
    { id: "vision", label: "Vision", value: 133.75 },
    { id: "speech", label: "Speech to text", value: 22.1 },
  ],
  "30d": [
    { id: "large", label: "Large reasoning", value: 1504.2 },
    { id: "fast", label: "Fast chat", value: 1688.4 },
    { id: "embed", label: "Embeddings", value: 240.05 },
    { id: "vision", label: "Vision", value: 391.6 },
    { id: "speech", label: "Speech to text", value: 118.3 },
  ],
  "90d": [
    { id: "large", label: "Large reasoning", value: 3920.5 },
    { id: "fast", label: "Fast chat", value: 5012.7 },
    { id: "embed", label: "Embeddings", value: 1310.2 },
    { id: "vision", label: "Vision", value: 902.4 },
    { id: "speech", label: "Speech to text", value: 1488.9 },
  ],
}

export { SPEND_BY_MODEL }
export type { BreakdownPeriod }
