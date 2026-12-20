"use client"

import { useState } from "react"
import { ArrowUpIcon, BrainIcon, GlobeIcon, PaperclipIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function ButtonGroupComposer() {
  const [think, setThink] = useState(true)
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-3 shadow-ring">
      <p className="px-1 text-title text-muted-foreground">Compare Postgres and SQLite for a local app</p>
      <div className="flex items-center justify-between">
        <ButtonGroup aria-label="Composer tools">
          <Button variant="outline" size="sm" aria-label="Attach file">
            <PaperclipIcon />
          </Button>
          <Button variant="outline" size="sm">
            <GlobeIcon data-icon="inline-start" />
            Search
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-pressed={think}
            onClick={() => setThink((t) => !t)}
            className="aria-pressed:bg-wash-on"
          >
            <BrainIcon data-icon="inline-start" />
            Think
          </Button>
        </ButtonGroup>
        <Button size="icon" aria-label="Send">
          <ArrowUpIcon />
        </Button>
      </div>
    </div>
  )
}
