import type { VolumeRatePoint } from "@/components/dashboard/volume-rate-chart"

// Requests and failures per hour, midnight to midnight UTC.
const VOLUME = [64, 41, 28, 22, 37, 96, 420, 1180, 2240, 3310, 3620, 3480, 2990, 3270, 3540, 3390, 2870, 2110, 1460, 980, 610, 390, 210, 112]
const FAILED = [1, 0, 4, 0, 5, 1, 5, 13, 27, 43, 261, 334, 96, 42, 46, 41, 143, 38, 16, 11, 7, 4, 3, 1]

export const HOURS: VolumeRatePoint[] = VOLUME.map((volume, h) => ({ label: `${String(h).padStart(2, "0")}:00`, volume, failed: FAILED[h] }))

export const HOUR_INCIDENTS = [
  { from: "10:00", to: "12:00", title: "Model provider returned errors in Europe" },
  { from: "16:00", to: "16:00", title: "Search index rebuilt" },
]

/** A small internal agent: some hours have no calls at all, and one failure swings the rate. */
export const QUIET: VolumeRatePoint[] = [0, 0, 0, 3, 8, 14, 131, 162, 148, 9, 172, 155, 128, 21, 6, 0].map((volume, i) => ({
  label: `${String(i + 6).padStart(2, "0")}:00`,
  volume,
  failed: [0, 0, 0, 1, 0, 3, 4, 5, 3, 2, 6, 4, 3, 1, 2, 0][i],
}))
