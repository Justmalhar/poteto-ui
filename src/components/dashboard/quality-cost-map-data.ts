import type { QualityCostPoint } from "@/components/dashboard/quality-cost-map-model"

/** Example scores from a support suite at a fictional company, not published benchmarks. */
export const MODELS: QualityCostPoint[] = [
  { name: "Nano", quality: 0.712, cost: 0.38, requests: 21400, samples: 1200 },
  { name: "Mini", quality: 0.806, cost: 1.15, requests: 96800, samples: 1200 },
  { name: "Swift", quality: 0.788, cost: 1.9, requests: 12100, samples: 1200 },
  { name: "Standard", quality: 0.881, cost: 4.6, requests: 58200, samples: 1200 },
  { name: "Standard long", quality: 0.874, cost: 8.2, requests: 30500, samples: 1200 },
  { name: "Legacy large", quality: 0.836, cost: 14.5, requests: 17300, samples: 1200 },
  { name: "Large", quality: 0.924, cost: 19.8, requests: 9400, samples: 1200 },
  { name: "Large thinking", quality: 0.941, cost: 52, requests: 2100, samples: 640 },
  { name: "Tuned mini", quality: 0.9, cost: 1.6, requests: 600, samples: 42 },
]

export const PROMPTS: QualityCostPoint[] = [
  { name: "v9", quality: 0.842, cost: 3.1, requests: 0, samples: 400 },
  { name: "v10", quality: 0.861, cost: 3.4, requests: 0, samples: 400 },
  { name: "v11", quality: 0.858, cost: 4.4, requests: 4100, samples: 400 },
  { name: "v12", quality: 0.893, cost: 4.2, requests: 38200, samples: 400 },
  { name: "v12 with examples", quality: 0.897, cost: 4.3, requests: 6800, samples: 400 },
  { name: "v13 draft", quality: 0.904, cost: 3.7, requests: 300, samples: 28 },
]
