"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarClockIcon, ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const today = new Date(2026, 5, 17)

export default function CalendarScheduleTask() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date>()

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
      <div className="flex flex-col gap-1">
        <span className="text-label font-medium">Schedule this prompt</span>
        <span className="text-ui text-muted-foreground">“Summarize yesterday&apos;s support tickets and flag anything urgent.”</span>
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="secondary" className="justify-between" />}>
          <span className="flex items-center gap-2">
            <CalendarClockIcon />
            {date ? `Runs ${format(date, "EEEE, MMM d")}` : "Pick a day"}
          </span>
          <ChevronDownIcon className="text-ink-3" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            today={today}
            selected={date}
            onSelect={(d) => {
              setDate(d)
              setOpen(false)
            }}
            disabled={{ before: today }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
