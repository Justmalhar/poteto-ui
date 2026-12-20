"use client"

import * as React from "react"
import { ScrollAnchor } from "@/components/ai/scroll-anchor"
import { Button } from "@/components/ui/button"

export default function ScrollAnchorToggle() {
  const [visible, setVisible] = React.useState(true)
  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-xl bg-card p-5">
      <div className="relative h-44 w-full overflow-hidden">
        <p className="text-prose text-foreground [mask-image:linear-gradient(black_40%,transparent_92%)]">
          The migration touches three tables. Run it inside a transaction so a failure halfway leaves the schema untouched, then backfill the new column in batches of ten thousand rows to keep locks short.
        </p>
        <div className="absolute inset-x-0 bottom-2 flex justify-center">
          <ScrollAnchor visible={visible} onClick={() => setVisible(false)} />
        </div>
      </div>
      <Button variant="secondary" size="sm" onClick={() => setVisible((v) => !v)}>
        {visible ? "Hide button" : "Show button"}
      </Button>
    </div>
  )
}
