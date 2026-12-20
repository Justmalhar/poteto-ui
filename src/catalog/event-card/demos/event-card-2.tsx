"use client"

import * as React from "react"
import { EventCard, EventCreateCard, type CalendarEventData } from "@/components/generative/event-card"

export default function EventCardCreate() {
  const [created, setCreated] = React.useState<CalendarEventData | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">
        {created ? "Done, it is on your calendar." : "I drafted the 1:1 with Kenji; adjust anything before I save it."}
      </p>
      {created ? (
        <EventCard data={created} added actions={null} />
      ) : (
        <EventCreateCard
          calendar="Work calendar"
          draft={{
            title: "1:1 with Kenji",
            date: "2026-12-23",
            startTime: "10:00",
            endTime: "10:30",
            attendees: [{ name: "Kenji Sato" }, { name: "Leah Cohen" }],
          }}
          onCreate={setCreated}
        />
      )}
    </div>
  )
}
