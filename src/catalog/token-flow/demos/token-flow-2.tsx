"use client"

import * as React from "react"
import { TokenFlow } from "@/components/dashboard/token-flow"
import { WEEK, WEEK_AFTER } from "@/components/dashboard/token-flow-data"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function TokenFlowBeforeAfter() {
  const [week, setWeek] = React.useState("before")
  return (
    <div className="w-full max-w-[860px]">
      <TokenFlow
        title="Code review fix"
        description="Large diffs are now split before review, so fewer runs hit the limit"
        data={week === "before" ? WEEK : WEEK_AFTER}
        defaultPinned={{ source: "Code review" }}
        action={
          <ToggleGroup aria-label="Week" size="sm" value={[week]} onValueChange={(next) => next[0] && setWeek(next[0])}>
            <ToggleGroupItem value="before">Before</ToggleGroupItem>
            <ToggleGroupItem value="after">After</ToggleGroupItem>
          </ToggleGroup>
        }
      />
    </div>
  )
}
