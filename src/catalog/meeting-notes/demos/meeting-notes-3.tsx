"use client"

import { MeetingNotes } from "@/components/templates/meeting-notes"
import { useMeeting } from "@/catalog/meeting-notes/use-meeting"

export default function MeetingNotesStopped() {
  const demo = useMeeting({ status: "failed", notes: 2 })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <MeetingNotes {...demo} />
    </div>
  )
}
