"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { clock, type MeetingPerson } from "@/components/templates/meeting-notes-data"

function Face({ person, className }: { person?: MeetingPerson; className?: string }) {
  const letters = person && !person.unknown ? person.name.split(/\s+/).map((word) => word.charAt(0)).slice(0, 2).join("") : "?"
  return (
    <Avatar aria-hidden className={cn("size-6 shrink-0", className)}>
      <AvatarFallback className="text-meta">{letters.toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

/** Several lines of text in place. Enter saves, Escape puts the old text back. */
function LineEditor({ label, value, hint, onSave, onClose }: { label: string; value: string; hint?: string; onSave: (text: string) => void; onClose: () => void }) {
  const id = React.useId()
  const [text, setText] = React.useState(value)
  const save = () => {
    const next = text.trim()
    if (next && next !== value) onSave(next)
    onClose()
  }
  return (
    <form
      className="flex min-w-0 flex-1 flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === "Escape") {
          event.stopPropagation()
          onClose()
        }
        if (event.key === "Enter" && !event.shiftKey && event.target instanceof HTMLTextAreaElement) {
          event.preventDefault()
          save()
        }
      }}
    >
      <Textarea autoFocus aria-label={label} aria-describedby={hint ? id : undefined} value={text} onFocus={(event) => event.target.setSelectionRange(value.length, value.length)} onChange={(event) => setText(event.target.value)} className="min-h-16 md:text-label" />
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <Button type="submit" size="sm" disabled={!text.trim()}>
          Save
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        {hint && (
          <p id={id} className="min-w-0 flex-1 basis-32 text-caption font-normal text-pretty text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
    </form>
  )
}

type PlayerProps = {
  time: number
  duration: number
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  onSeek: (seconds: number) => void
}

/** Your audio element does the playing. This shows where it is and says where to go. */
function MeetingPlayer({ time, duration, playing, onPlayingChange, onSeek }: PlayerProps) {
  return (
    <div role="group" aria-label="Recording" className="flex min-w-0 items-center gap-3 px-3 py-2.5 @4xl/meeting:px-5">
      <Button size="icon" aria-label={playing ? "Pause" : "Play"} onClick={() => onPlayingChange(!playing)}>
        {playing ? <PauseIcon aria-hidden className="fill-current" /> : <PlayIcon aria-hidden className="translate-x-px fill-current" />}
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Back 10 seconds" onClick={() => onSeek(Math.max(0, time - 10))} className="text-ink-3 hover:text-foreground">
        <RotateCcwIcon aria-hidden />
      </Button>
      <span className="w-11 shrink-0 text-end text-caption font-medium tabular-nums">{clock(time)}</span>
      <Slider aria-label="Place in the recording" min={0} max={duration} step={1} value={Math.min(time, duration)} formatValue={clock} onValueChange={(value) => onSeek(Array.isArray(value) ? value[0] : (value as number))} className="min-w-0 flex-1" />
      <span className="w-11 shrink-0 text-caption font-medium text-muted-foreground tabular-nums">{clock(duration)}</span>
    </div>
  )
}

const CONSENT = {
  yes: { icon: "done", label: "Agreed" },
  waiting: { icon: "queued", label: "Not answered" },
  no: { icon: "skipped", label: "Said no" },
} as const

type ConsentProps = {
  people: MeetingPerson[]
  onStart?: () => void
  onAskAgain?: (person: string) => void
}

/** Before anything is recorded: who agreed, who has not, and what happens to the ones who said no. */
function MeetingConsent({ people, onStart, onAskAgain }: ConsentProps) {
  // No answer on record is no consent.
  const waiting = people.filter((person) => (person.consent ?? "waiting") === "waiting")
  const refused = people.filter((person) => person.consent === "no")
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring">
      <div>
        <h2 className="text-title font-medium">Everyone has to agree first</h2>
        <p className="mt-1 text-ui font-normal text-pretty text-muted-foreground">Nothing is recorded yet. Each person gets a message that asks for a yes or a no, and can change their mind at any time.</p>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {people.map((person) => {
          const { icon, label } = CONSENT[person.consent ?? "waiting"]
          return (
            <li key={person.id} className="flex min-h-12 min-w-0 items-center gap-3 py-2">
              <Face person={person} className="size-8" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-label font-medium">{person.name}</span>
                <span className="flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
                  <StatusIcon aria-hidden status={icon} className="size-3.5" />
                  {label}
                </span>
              </span>
              {waiting.includes(person) && onAskAgain && (
                <Button variant="secondary" size="sm" aria-label={`Ask ${person.name} again`} onClick={() => onAskAgain(person.id)}>
                  Ask again
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <Button disabled={!onStart || waiting.length > 0} onClick={onStart}>
          Start recording
        </Button>
        <p role="status" className="min-w-0 flex-1 basis-40 text-ui font-normal text-pretty text-muted-foreground">
          {waiting.length > 0
            ? `Waiting for ${waiting.map((person) => person.name).join(" and ")}.`
            : refused.length > 0
              ? `${refused.map((person) => person.name).join(" and ")} will be left out of the recording and the notes.`
              : "Everyone agreed."}
        </p>
      </div>
    </div>
  )
}

export { Face, LineEditor, MeetingConsent, MeetingPlayer }
