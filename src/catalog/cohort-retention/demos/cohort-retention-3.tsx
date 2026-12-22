import { CohortRetention } from "@/components/dashboard/cohort-retention"
import { WEEKLY } from "@/components/dashboard/cohort-retention-data"

export default function CohortRetentionNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <CohortRetention title="Weekly retention" cohorts={WEEKLY} />
    </div>
  )
}
