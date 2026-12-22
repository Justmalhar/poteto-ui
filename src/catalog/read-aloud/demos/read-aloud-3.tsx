"use client"

import { ReadAloud, type ReadAloudPart } from "@/components/ai/read-aloud"

const PARTS: ReadAloudPart[] = [
  { id: "a", as: "h3", text: "Before your flight on Tuesday" },
  { id: "b", text: "Check in opens at 07:15 on Monday. Your seat, 14C, is on the aisle, and the bag you added may weigh up to 23 kilos." },
  { id: "c", text: "Leave home by 09:40. The tram to the airport runs every ten minutes, but the line is closed after the stadium, so a bus covers the last two stops." },
]

export default function ReadAloudDevice() {
  return (
    <div className="w-full max-w-[520px] rounded-xl bg-card p-5">
      <ReadAloud device parts={PARTS} />
    </div>
  )
}
