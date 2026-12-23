"use client"

import { MeetingNotes } from "@/components/templates/meeting-notes"
import { INVITED, useMeeting } from "@/catalog/meeting-notes/use-meeting"

export default function MeetingNotesRecording() {
  const demo = useMeeting({ status: "consent", people: INVITED })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <MeetingNotes {...demo} />
    </div>
  )
}
