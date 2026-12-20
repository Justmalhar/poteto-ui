import { AwaySummary } from "@/components/dashboard/away-summary"
import { AWAY_ITEMS } from "@/components/dashboard/away-summary-data"

export default function AwaySummaryChat() {
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3 rounded-xl bg-background p-4">
      <p className="self-end rounded-lg bg-muted px-3.5 py-2 text-prose">I am back, what happened?</p>
      <AwaySummary items={AWAY_ITEMS} away="47m" stroke />
    </div>
  )
}
