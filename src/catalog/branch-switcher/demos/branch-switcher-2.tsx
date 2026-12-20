"use client"

import * as React from "react"
import { BranchSwitcher } from "@/components/ai/branch-switcher"

export default function BranchSwitcherEdges() {
  const [first, setFirst] = React.useState(0)
  const [last, setLast] = React.useState(3)
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-5">
      <div className="flex items-center gap-3">
        <BranchSwitcher index={first} count={3} onIndexChange={setFirst} />
        <span className="text-caption font-medium text-muted-foreground">Previous disabled on the first version</span>
      </div>
      <div className="flex items-center gap-3">
        <BranchSwitcher index={last} count={4} onIndexChange={setLast} />
        <span className="text-caption font-medium text-muted-foreground">Next disabled on the newest</span>
      </div>
    </div>
  )
}
