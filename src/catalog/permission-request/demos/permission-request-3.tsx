import { DatabaseIcon } from "lucide-react"
import { PermissionRequest } from "@/components/ai/permission-request"

export default function PermissionRequestNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <PermissionRequest
        agent="Analyst"
        icon={<DatabaseIcon />}
        action="Query the production database"
        reason="To count weekly active teams since March for your board deck."
        scope={["db.analytics.read", "tables: events, teams", "row limit 50,000"]}
      />
    </div>
  )
}
