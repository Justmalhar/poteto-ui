import { CopyIcon, DatabaseIcon, RotateCcwIcon, TableIcon } from "lucide-react"
import { ToolCall } from "@/components/ai/tool-call"

const SQL = "SELECT plan, count(*) AS seats\nFROM subscriptions\nWHERE status = 'active'\nGROUP BY plan\nORDER BY seats DESC;"
const ROWS = [
  { plan: "team", seats: 1284 },
  { plan: "pro", seats: 642 },
  { plan: "enterprise", seats: 97 },
]

export default function ToolCallDetails() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5 pt-12 pr-12">
      <ToolCall
        name="Query database"
        icon={<DatabaseIcon />}
        description="Active seats by plan"
        status="done"
        duration={0.8}
        args={SQL}
        result={ROWS}
        defaultOpen
        actions={[
          { label: "Run again", icon: <RotateCcwIcon /> },
          { label: "Copy query", icon: <CopyIcon /> },
          { label: "Open as table", icon: <TableIcon /> },
        ]}
      />
      <p className="text-prose font-normal text-foreground">Team has the most active seats at 1,284, about twice Pro.</p>
    </div>
  )
}
