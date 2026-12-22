import type { Cohort } from "@/components/dashboard/cohort-retention"

const cohort = (label: string, size: number, rates: number[]): Cohort => ({ label, size, returned: rates.map((r) => Math.round((size * r) / 100)), open: rates.length > 0 })

/** Weekly groups up to Dec 14, 2026. The last number in each row belongs to the week in progress. Memory launched on Nov 2. */
export const WEEKLY: Cohort[] = [
  cohort("Oct 12", 412, [58, 44, 37, 33, 31, 30, 29, 28, 12]),
  cohort("Oct 19", 388, [56, 43, 36, 34, 31, 29, 28, 13]),
  cohort("Oct 26", 455, [59, 45, 38, 33, 32, 30, 14]),
  cohort("Nov 2", 521, [66, 54, 48, 45, 43, 19]),
  cohort("Nov 9", 498, [68, 55, 50, 46, 20]),
  cohort("Nov 16", 547, [67, 57, 51, 22]),
  cohort("Nov 23", 38, [74, 63, 29]),
  cohort("Nov 30", 566, [69, 27]),
  cohort("Dec 7", 603, [31]),
]

export const MONTHLY: Cohort[] = [
  { label: "August", size: 1840, returned: [920, 754, 699, 281], open: true },
  { label: "September", size: 2105, returned: [1095, 884, 371], open: true },
  { label: "October", size: 2290, returned: [1282, 503], open: true },
  { label: "November", size: 2614, returned: [745], open: true },
]
