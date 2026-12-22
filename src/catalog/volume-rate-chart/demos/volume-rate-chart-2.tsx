import { VolumeRateChart } from "@/components/dashboard/volume-rate-chart"
import { QUIET } from "@/components/dashboard/volume-rate-chart-data"

export default function VolumeRateChartQuiet() {
  return (
    <div className="w-full max-w-[680px]">
      <VolumeRateChart title="Invoice agent" description="Dec 14 by hour, UTC" data={QUIET} volumeLabel="Runs" rateLabel="Failure rate" />
    </div>
  )
}
