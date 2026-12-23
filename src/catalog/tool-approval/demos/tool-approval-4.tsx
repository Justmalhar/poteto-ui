"use client"

import * as React from "react"
import { ListChecksIcon } from "lucide-react"
import { ToolApproval } from "@/components/ai/tool-approval"

const CALLS = [
  { id: "stop", name: "Stop the old worker", command: "fly scale count 0 --app mail-worker-v1" },
  { id: "migrate", name: "Add the retries column", command: "psql $DATABASE_URL -c 'alter table jobs add column retries int not null default 0'" },
  { id: "deploy", name: "Deploy the new worker", command: "fly deploy --app mail-worker-v2 --strategy rolling" },
  { id: "drop", name: "Delete the old queue", command: "redis-cli del mail:v1:pending", description: "212 jobs are still in it. This cannot be undone." },
]

export default function ToolApprovalSeveral() {
  const [ran, setRan] = React.useState<string[]>()
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">Four steps move mail to the new worker. Leave out any you would like to run yourself.</p>
      <ToolApproval name="Move the mail worker" icon={<ListChecksIcon />} description="Production, in this order" calls={CALLS} onApprove={({ calls }) => setRan(calls)} />
      {ran && (
        <p className="text-ui font-medium text-pretty text-muted-foreground">
          The agent may run: {ran.map((id) => CALLS.find((call) => call.id === id)?.name.toLowerCase()).join(", ")}.
        </p>
      )}
    </div>
  )
}
