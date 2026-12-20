"use client"

import * as React from "react"
import { EventCard, type CalendarEventData } from "@/components/generative/event-card"

const event: CalendarEventData = {
  title: "Design review: composer v2",
  start: "2026-12-22T14:00",
  end: "2026-12-22T14:45",
  calendar: "Work calendar",
  conference: "meet.example.com/poteto-design",
  attendees: [
    { name: "Ana Ruiz" },
    { name: "Kenji Sato" },
    { name: "Leah Cohen" },
    { name: "Omar Haddad" },
    { name: "Ivy Chen" },
    { name: "Sam Patel" },
  ],
}

export default function EventCardReady() {
  const [added, setAdded] = React.useState(false)
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Ana sent an invite for Tuesday afternoon; it fits between your 1:00 and 3:30.</p>
      <EventCard data={event} added={added} onAdd={() => setAdded(true)} />
    </div>
  )
}
