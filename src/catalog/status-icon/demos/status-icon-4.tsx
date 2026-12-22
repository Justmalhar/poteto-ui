import { StatusIcon } from "@/components/ui/status-icon"

const SIZES = ["size-3.5", "size-4", "size-5", "size-8"]

export default function StatusIconSizes() {
  return (
    <div className="grid grid-cols-4 items-center justify-items-center gap-x-8 gap-y-6">
      {SIZES.map((size) => <StatusIcon key={size} status="running" progress={35} className={size} />)}
      {SIZES.map((size) => <StatusIcon key={size} status="waiting" className={size} />)}
      {SIZES.map((size) => <StatusIcon key={size} status="done" className={size} />)}
    </div>
  )
}
