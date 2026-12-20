import { wave } from "@/components/dashboard/stat-card-data"
import type { MeteringDay } from "@/components/dashboard/metering-chart"

/** A month of daily values with the days after `today` (zero-based) left empty. */
function meteringMonth(month: string, days: number, today: number, base: number, swing: number, seed: number): MeteringDay[] {
  const values = wave(days, base, swing, seed, base * 0.01)
  return values.map((v, i) => ({ label: `${month} ${i + 1}`, value: i > today ? null : i === today ? Math.round(v * 0.42) : Math.round(v) }))
}

const DECEMBER_TOKENS = meteringMonth("Dec", 31, 19, 2_400_000, 520_000, 3)
const NOVEMBER_SPEND = meteringMonth("Nov", 30, 30, 64, 14, 8).map((d) => ({ ...d, value: d.value === null ? null : d.value + 0.37 }))

export { meteringMonth, DECEMBER_TOKENS, NOVEMBER_SPEND }
