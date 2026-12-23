"use client"

import * as React from "react"
import type { MeetingNote, MeetingPerson, MeetingStatus, TranscriptLine } from "@/components/templates/meeting-notes-data"

const PEOPLE: MeetingPerson[] = [
  { id: "mara", name: "Mara Lind", consent: "yes" },
  { id: "tom", name: "Tom Okafor", consent: "yes" },
  { id: "v3", name: "Voice 3", unknown: true, consent: "yes" },
]
export const INVITED: MeetingPerson[] = [PEOPLE[0], { ...PEOPLE[1], consent: "waiting" }, { id: "v3", name: "Priya Raman", consent: "yes" }]

const SAID: [person: string, start: number, text: string, unsure?: string][] = [
  ["mara", 4, "Morning. Two things today, the fall launch date and who talks to the linen supplier."],
  ["tom", 16, "On the date, the photos are done on September 4. I would not go before the ninth."],
  ["v3", 31, "The ninth works for the warehouse. We have the extra shift from the seventh."],
  ["mara", 43, "Then we launch on September 9. Tom, can you tell the photo studio?"],
  ["tom", 55, "Yes, I will write to them today."],
  ["mara", 63, "Good. Now the linen. The last delivery was eleven days late."],
  ["v3", 74, "It was. I spoke to Fennel and Co and they can hold two hundred sets for us.", "two hundred"],
  ["tom", 88, "What does that cost us?"],
  ["v3", 93, "They did not say. I can ask for a price before Friday."],
  ["mara", 103, "Please do. If it is under four thousand we take it, and I do not need another meeting for that."],
  ["tom", 118, "What about the table runners? We never picked a color."],
  ["mara", 127, "Let us leave that until we see the photos."],
]
export const LINES: TranscriptLine[] = SAID.map(([person, start, text, unsure], i) => ({ id: `l${i + 1}`, person, start, end: SAID[i + 1]?.[1] ?? 136, text, unsure }))
const DURATION = 136

export const NOTES: MeetingNote[] = [
  { id: "n1", kind: "decision", text: "The fall collection launches on September 9.", lines: ["l2", "l4"] },
  { id: "n2", kind: "decision", text: "Take the linen from Fennel and Co if it costs less than $4,000.", lines: ["l10"] },
  { id: "n3", kind: "task", text: "Tell the photo studio about the launch date", lines: ["l5"], owner: "tom", due: "Today" },
  { id: "n4", kind: "task", text: "Ask Fennel and Co for a price for 200 sets", lines: ["l7", "l9"], owner: "v3", due: "Fri, Jul 3" },
  { id: "n5", kind: "task", text: "Book the extra warehouse shift", lines: [] },
  { id: "n6", kind: "point", text: "The last linen delivery was eleven days late.", lines: ["l6"] },
  { id: "n7", kind: "question", text: "Which color are the table runners? Wait for the photos.", lines: ["l11", "l12"] },
]

type Start = { status?: MeetingStatus; people?: MeetingPerson[]; lines?: number; notes?: number; time?: number }

/** Stands in for your recorder, your audio element and your server. No sound is played. */
export function useMeeting({ status: first = "ready", people: who = PEOPLE, lines: heard = LINES.length, notes: written = NOTES.length, time: at = 0 }: Start = {}) {
  const [status, setStatus] = React.useState<MeetingStatus>(first)
  const [people, setPeople] = React.useState(who)
  const [lines, setLines] = React.useState(() => LINES.slice(0, heard))
  const [notes, setNotes] = React.useState(() => NOTES.slice(0, written))
  const [time, setTime] = React.useState(at)
  const [duration, setDuration] = React.useState(DURATION)
  const [playing, setPlaying] = React.useState(false)
  const [sending, setSending] = React.useState<"sending" | "sent">()
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach(clearTimeout)
  }, [])
  const later = (ms: number, run: () => void) => timers.current.add(setTimeout(run, ms))

  React.useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((now) => Math.min(duration, now + 0.25)), 250)
    return () => clearInterval(timer)
  }, [playing, duration])
  if (playing && time >= duration) setPlaying(false)

  // The recording runs six times as fast, so a visitor sees lines and notes arrive.
  React.useEffect(() => {
    if (status !== "recording") return
    const timer = setInterval(() => setTime((now) => Math.min(DURATION, now + 1)), 170)
    return () => clearInterval(timer)
  }, [status])
  const live = status === "recording" || status === "paused"
  const spoken = live
    ? LINES.filter((line) => line.start < time).map((line) => {
        if (line.end <= time) return line
        const words = line.text.split(" ")
        return { ...line, live: true, unsure: undefined, text: words.slice(0, Math.max(1, Math.ceil(((time - line.start) / (line.end - line.start)) * words.length))).join(" ") }
      })
    : lines
  const noted = live ? NOTES.filter((note) => note.lines.length > 0 && note.lines.every((id) => LINES.some((line) => line.id === id && line.end <= time))) : notes

  const write = (from: TranscriptLine[]) => {
    const found = NOTES.filter((note) => from.length === LINES.length || (note.lines.length > 0 && note.lines.every((id) => from.some((line) => line.id === id))))
    setStatus("writing")
    found.forEach((_, i) => later(700 + i * 450, () => setNotes(found.slice(0, i + 1))))
    later(900 + found.length * 450, () => setStatus("ready"))
  }

  return {
    title: "Fall launch check-in",
    date: "Tuesday, June 30",
    status,
    people,
    lines: spoken,
    notes: noted,
    time,
    duration,
    playing,
    sending,
    onPlayingChange: (next: boolean) => {
      if (next && time >= duration) setTime(0)
      setPlaying(next)
    },
    onSeek: setTime,
    onStart: () => {
      setTime(0)
      setStatus("recording")
    },
    onPauseChange: (paused: boolean) => setStatus(paused ? "paused" : "recording"),
    onStop: () => {
      const kept = spoken.map((line) => ({ ...line, live: false, end: Math.min(line.end, time) }))
      setLines(kept)
      setNotes([])
      setDuration(time)
      setTime(0)
      write(kept.filter((line) => line.end === LINES.find((entry) => entry.id === line.id)?.end))
    },
    onRetry: () => write(lines),
    onAskAgain: (id: string) => later(900, () => setPeople((all) => all.map((person) => (person.id === id ? { ...person, consent: "yes" as const } : person)))),
    onNotesChange: live || status === "writing" ? undefined : setNotes,
    onLineChange: live ? undefined : (id: string, text: string) => setLines((all) => all.map((line) => (line.id === id ? { ...line, text, unsure: undefined, edited: true } : line))),
    onLineRemove: live ? undefined : (id: string) => setLines((all) => all.filter((line) => line.id !== id)),
    onLineRestore: (line: TranscriptLine) => setLines((all) => [...all.filter((entry) => entry.id !== line.id), line].sort((a, b) => a.start - b.start)),
    onRenamePerson: (id: string, name: string) => setPeople((all) => all.map((person) => (person.id === id ? { ...person, name, unknown: false } : person))),
    onSendTasks: () => {
      setSending("sending")
      later(1100, () => setSending("sent"))
    },
  }
}
