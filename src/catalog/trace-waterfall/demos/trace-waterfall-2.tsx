import { TraceWaterfall } from "@/components/dashboard/trace-waterfall"
import { TRACE_RUN } from "@/components/dashboard/trace-waterfall-data"

export default function TraceWaterfallNarrow() {
  return (
    <div className="w-full max-w-[420px]">
      <TraceWaterfall root={TRACE_RUN} defaultCollapsed={["research"]} defaultSelected="crm" title="Failed step" />
    </div>
  )
}
