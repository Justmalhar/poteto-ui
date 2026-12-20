import type { BudgetPoint } from "@/components/dashboard/token-budget"

// Seeded so the server and the client agree; a few runs spike past the limit.
export const RUNS: BudgetPoint[] = Array.from({ length: 16 }, (_, i) => ({
  label: `#${1480 + i}`,
  value: Math.round(1_150_000 + 520_000 * Math.sin(i * 1.7 + 0.6) + 260_000 * Math.cos(i * 0.8) + (i % 5 === 3 ? 650_000 : 0)),
}))

export const DAYS: BudgetPoint[] = ["Dec 8", "Dec 9", "Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14"].map((label, i) => ({
  label,
  value: Math.round(42 + 14 * Math.sin(i * 1.3 + 1.2) + (i === 4 ? 18 : 0)),
}))
