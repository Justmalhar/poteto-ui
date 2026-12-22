import { VolumeRateChart } from "@/components/dashboard/volume-rate-chart"
import { HOUR_INCIDENTS, HOURS } from "@/components/dashboard/volume-rate-chart-data"

export default function VolumeRateChartNarrow() {
  return (
    <div className="w-full max-w-[340px]">
      <VolumeRateChart title="Requests and errors" data={HOURS} incidents={HOUR_INCIDENTS} mono />
    </div>
  )
}
