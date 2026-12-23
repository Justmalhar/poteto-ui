export type MeetingPerson = {
  id: string
  name: string
  /** The voice is not matched to anyone yet. */
  unknown?: boolean
  /** Whether this person agreed to be recorded. Needed for the consent step only, where leaving it out counts as no answer. */
  consent?: "yes" | "waiting" | "no"
}

export type TranscriptLine = {
  id: string
  /** Id of the person who speaks. */
  person: string
  /** Seconds from the start of the recording. */
  start: number
  end: number
  text: string
  /** Words the model may have misheard, exactly as they stand in the text. */
  unsure?: string
  /** Still being heard. It can change. */
  live?: boolean
  edited?: boolean
}

export type MeetingNoteKind = "point" | "decision" | "task" | "question"

export type MeetingNote = {
  id: string
  kind: MeetingNoteKind
  text: string
  /** Ids of the transcript lines it rests on. A note without any is marked for a check. */
  lines: string[]
  /** A person changed it. Keep the text when the notes are written again. */
  edited?: boolean
  /** Tasks only: id of the person who does it. */
  owner?: string
  /** Tasks only, already formatted, such as "Fri, Jul 10". */
  due?: string
  done?: boolean
}

/**
 * consent: nothing is recorded yet. recording: the microphone is on. paused: it is off for now.
 * writing: the recording is over and the notes are on their way. failed: the notes stopped, the transcript is safe.
 */
export type MeetingStatus = "consent" | "recording" | "paused" | "writing" | "ready" | "failed"

/** 754 becomes "12:34", and an hour or more gets its hours. */
export function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  const [h, m, s] = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60]
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`
}

/** The lines that are still there, in the order they were said. */
export function proofOf(note: MeetingNote, lines: TranscriptLine[]) {
  return lines.filter((line) => note.lines.includes(line.id))
}

export function activeLine(lines: TranscriptLine[], time: number) {
  return lines.findLast((line) => line.start <= time && time < line.end)
}
