"use client"

import * as React from "react"
import { CalendarClockIcon, FlaskConicalIcon, MoonIcon, PlayIcon } from "lucide-react"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { SplitButton } from "@/components/ui/split-button"

export default function SplitButtonRun() {
  const [note, setNote] = React.useState("Checks 214 open tickets and drafts replies.")
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-5">
      <div className="flex flex-col gap-1">
        <p className="text-label font-medium">Ticket triage</p>
        <p aria-live="polite" className="text-ui font-normal text-pretty text-muted-foreground">
          {note}
        </p>
      </div>
      <SplitButton
        onClick={() => setNote("Running now on all 214 tickets.")}
        menuLabel="More ways to run"
        align="start"
        menu={
          <>
            <DropdownMenuItem onClick={() => setNote("Trying it on 10 tickets. Nothing is saved.")}>
              <FlaskConicalIcon />
              Try on 10 tickets
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setNote("Runs tonight at 22:00, at half the price.")}>
              <MoonIcon />
              Run tonight, half price
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setNote("Set to run every weekday at 8:00.")}>
              <CalendarClockIcon />
              Run every weekday
            </DropdownMenuItem>
          </>
        }
      >
        <PlayIcon data-icon="inline-start" />
        Run agent
      </SplitButton>
    </div>
  )
}
