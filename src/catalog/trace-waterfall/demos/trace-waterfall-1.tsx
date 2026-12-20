import { TraceWaterfall } from "@/components/dashboard/trace-waterfall"
import { TRACE_RUN } from "@/components/dashboard/trace-waterfall-data"

export default function TraceWaterfallDemo() {
  return (
    <div className="w-full max-w-[1000px]">
      <TraceWaterfall root={TRACE_RUN} />
    </div>
  )
}
