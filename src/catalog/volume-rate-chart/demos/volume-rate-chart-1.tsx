import { VolumeRateChart } from "@/components/dashboard/volume-rate-chart"
import { HOUR_INCIDENTS, HOURS } from "@/components/dashboard/volume-rate-chart-data"

export default function VolumeRateChartDay() {
  return (
    <div className="w-full max-w-[680px]">
      <VolumeRateChart title="Requests and errors" description="Dec 14 by hour, UTC" data={HOURS} incidents={HOUR_INCIDENTS} />
    </div>
  )
}
