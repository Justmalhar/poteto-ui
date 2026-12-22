import { CohortRetention } from "@/components/dashboard/cohort-retention"
import { MONTHLY } from "@/components/dashboard/cohort-retention-data"

export default function CohortRetentionMonthly() {
  return (
    <div className="w-full max-w-[520px]">
      <CohortRetention title="Workspaces still active" cohorts={MONTHLY} period="month" defaultUnit="count" />
    </div>
  )
}
