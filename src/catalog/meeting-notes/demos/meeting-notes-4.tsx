"use client"

import { MeetingNotes } from "@/components/templates/meeting-notes"
import { useMeeting } from "@/catalog/meeting-notes/use-meeting"

export default function MeetingNotesPhone() {
  const demo = useMeeting({ time: 47 })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <MeetingNotes {...demo} />
      </div>
    </div>
  )
}
