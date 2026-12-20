import { LogStream } from "@/components/dashboard/log-stream"
import { LOG_SEED } from "@/components/dashboard/log-stream-data"

export default function LogStreamNarrow() {
  return (
    <div className="w-full max-w-[400px]">
      <LogStream entries={LOG_SEED.slice(0, 40)} title="Requests" defaultLive={false} height={360} />
    </div>
  )
}
