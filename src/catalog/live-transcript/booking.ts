import type { TranscriptEntry } from "@/components/ai/live-transcript"

const OFFER = "I have a table by the window at eight, or a quieter one in the back room at half past seven. The back room has its own"

export const BOOKING: TranscriptEntry[] = [
  { id: "l1", speaker: "assistant", text: "Casa Lume, this is Rosa. How can I help?" },
  { id: "l2", speaker: "you", text: "Hi, I want to move my booking on Friday. It is under Okonkwo Reyes.", unsure: ["Okonkwo"] },
  { id: "l3", kind: "tool", label: "Looked up the booking", status: "done", detail: "Friday 14 March, 19:00, four people" },
  { id: "l4", speaker: "assistant", text: `${OFFER} fireplace and seats up to six.`, heard: OFFER.indexOf(" The back room") },
  { id: "l5", speaker: "you", text: "The window at eight, please. We are", tentative: "five now, not for" },
]
