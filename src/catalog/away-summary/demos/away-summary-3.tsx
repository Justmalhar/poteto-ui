import { AwaySummary } from "@/components/dashboard/away-summary"
import { AWAY_ITEMS } from "@/components/dashboard/away-summary-data"

export default function AwaySummaryQuiet() {
  return (
    <div className="w-full max-w-[560px]">
      <AwaySummary items={AWAY_ITEMS.filter((i) => i.group === "done")} away="Overnight" since="Fri 18:30" limit={4} />
    </div>
  )
}
