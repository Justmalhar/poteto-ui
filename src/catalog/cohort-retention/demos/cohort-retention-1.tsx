import { CohortRetention } from "@/components/dashboard/cohort-retention"
import { WEEKLY } from "@/components/dashboard/cohort-retention-data"

export default function CohortRetentionWeekly() {
  return (
    <div className="w-full max-w-[680px]">
      <CohortRetention title="Do people keep using the assistant?" description="By week of first message, up to Dec 14" cohorts={WEEKLY} />
    </div>
  )
}
