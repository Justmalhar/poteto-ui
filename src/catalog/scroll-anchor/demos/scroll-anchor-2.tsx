"use client"

import * as React from "react"
import { ScrollAnchor } from "@/components/ai/scroll-anchor"
import { Button } from "@/components/ui/button"

export default function ScrollAnchorUnread() {
  const [count, setCount] = React.useState(3)
  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-xl bg-card p-5">
      <div className="relative h-44 w-full overflow-hidden">
        <p className="text-prose text-foreground [mask-image:linear-gradient(black_40%,transparent_92%)]">
          You scrolled up to reread the deployment checklist while the agent kept working below. New messages wait under the fold until you come back down.
        </p>
        <div className="absolute inset-x-0 bottom-2 flex justify-center">
          <ScrollAnchor count={count} onClick={() => setCount(0)} />
        </div>
      </div>
      <Button variant="secondary" size="sm" onClick={() => setCount((n) => n + 1)}>
        New message arrives
      </Button>
    </div>
  )
}
