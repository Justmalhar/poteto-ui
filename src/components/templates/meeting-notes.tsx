"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { activeLine, clock, type MeetingNote, type MeetingPerson, type MeetingStatus, type TranscriptLine } from "@/components/templates/meeting-notes-data"
import { MeetingNotesList } from "@/components/templates/meeting-notes-list"
import { MeetingConsent, MeetingPlayer } from "@/components/templates/meeting-notes-parts"
import { MeetingTranscript, type TranscriptActions } from "@/components/templates/meeting-notes-transcript"

type Pane = "notes" | "transcript"

type MeetingNotesProps = Omit<React.ComponentProps<"div">, "children" | "title"> &
  TranscriptActions & {
    title: string
    /** Already formatted, such as "Tuesday, June 30". */
    date?: string
    people: MeetingPerson[]
    lines: TranscriptLine[]
    notes: MeetingNote[]
    status: MeetingStatus
    /** Where the recording is, in seconds. While recording, how long it has run. */
    time: number
    duration: number
    playing?: boolean
    sending?: "sending" | "sent" | "failed"
    /** With room for one column, the side that shows first. */
    defaultPane?: Pane
    onPlayingChange?: (playing: boolean) => void
    onSeek?: (seconds: number) => void
    onStart?: () => void
    onPauseChange?: (paused: boolean) => void
    onStop?: () => void
    /** Write the notes again after they stopped. */
    onRetry?: () => void
    onAskAgain?: (person: string) => void
    onNotesChange?: (notes: MeetingNote[]) => void
    /** Put a removed line back. Adds Undo. Delete the sound for good once this can no longer be called. */
    onLineRestore?: (line: TranscriptLine) => void
    /** Send every task to its owner. */
    onSendTasks?: () => void
  }

function MeetingNotes({ title, date, people, lines, notes, status, time, duration, playing = false, sending, defaultPane = "notes", onPlayingChange, onSeek, onStart, onPauseChange, onStop, onRetry, onAskAgain, onNotesChange, onLineChange, onLineRemove, onLineRestore, onRenamePerson, onSendTasks, className, ...props }: MeetingNotesProps) {
  const heading = React.useRef<HTMLHeadingElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [pane, setPane] = React.useState<Pane>(defaultPane)
  const [opened, setOpened] = React.useState<{ note: string; line: string } | null>(null)
  const latest = React.useRef(notes)
  React.useEffect(() => {
    latest.current = notes
  }, [notes])

  // Start, Stop and Write them again leave once they are pressed.
  const before = React.useRef(status)
  React.useEffect(() => {
    if (before.current !== status && document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
    before.current = status
  }, [status])

  const live = status === "recording" || status === "paused"
  const playable = !live && status !== "consent"
  const active = playable ? activeLine(lines, time)?.id : undefined

  const show = React.useCallback((id: string, force: boolean) => {
    const box = scroller.current
    const row = box?.querySelector<HTMLElement>(`[data-line="${CSS.escape(id)}"]`)
    if (!box || !row) return
    const [a, b] = [box.getBoundingClientRect(), row.getBoundingClientRect()]
    if (b.top >= a.top && b.bottom <= a.bottom) return
    // Someone who scrolled away to read is left alone. A press on a note always goes there.
    if (!force && (b.top > a.bottom + 160 || b.bottom < a.top - 160)) return
    box.scrollTo({ top: box.scrollTop + b.top - a.top - a.height / 3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }, [])

  React.useEffect(() => {
    if (playing && active) show(active, false)
  }, [playing, active, show])
  const last = lines.at(-1)
  React.useEffect(() => {
    if (status === "recording" && last) show(last.id, false)
  }, [status, last, show])

  const hear = (line: TranscriptLine, note: MeetingNote) => {
    setOpened({ note: note.id, line: line.id })
    setPane("transcript")
    onSeek?.(line.start)
    onPlayingChange?.(true)
    requestAnimationFrame(() => {
      show(line.id, true)
      // With one column the pressed button is gone, so focus follows to the line.
      if (!heading.current?.closest("[data-slot=meeting-notes]")?.querySelector<HTMLElement>("[data-note]")?.offsetParent) scroller.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(line.id)}"] button[aria-label^="Play"]`)?.focus({ preventScroll: true })
    })
  }

  const undo = (label: string, description: string, back?: () => void) => {
    heading.current?.focus({ preventScroll: true })
    const id = toasts.add({
      title: label,
      description,
      actionProps: back && {
        children: "Undo",
        onClick: () => {
          back()
          toasts.close(id)
        },
      },
    })
  }

  const removeNote = (note: MeetingNote) => {
    const index = notes.indexOf(note)
    onNotesChange?.(notes.filter((entry) => entry.id !== note.id))
    undo("Note removed", note.text, () => {
      const next = latest.current.filter((entry) => entry.id !== note.id)
      next.splice(index, 0, note)
      onNotesChange?.(next)
    })
  }
  const removeLine = (id: string) => {
    const line = lines.find((entry) => entry.id === id)
    if (!line) return
    onLineRemove?.(id)
    undo("Line removed from the recording", line.text, onLineRestore && (() => onLineRestore(line)))
  }

  return (
    <div data-slot="meeting-notes" data-pane={pane} className={cn("@container/meeting relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained className="bottom-18">
        <header className="flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 shadow-[0_1px_0_var(--border)] @4xl/meeting:px-5">
          <div className="min-w-0 flex-1 basis-48">
            <h1 ref={heading} tabIndex={-1} className="truncate text-title font-medium outline-none">
              {title}
            </h1>
            <p className="truncate text-caption font-medium text-muted-foreground tabular-nums">
              {[date, status !== "consent" && !live && `${clock(duration)} long`, `${people.length} people`].filter(Boolean).join(", ")}
            </p>
          </div>
          {live && (
            <div className="flex min-w-0 items-center gap-1.5">
              <p className="flex items-center gap-2 pe-1.5 text-ui font-medium tabular-nums">
                <span aria-hidden className={cn("size-2 rounded-full", status === "recording" ? "bg-destructive" : "bg-ink-36")} />
                <span role="status">{status === "recording" ? "Recording" : "Paused"}</span>
                {clock(time)}
              </p>
              {onPauseChange && (
                <Button variant="secondary" size="sm" onClick={() => onPauseChange(status === "recording")}>
                  {status === "recording" ? <PauseIcon aria-hidden data-icon="inline-start" /> : <PlayIcon aria-hidden data-icon="inline-start" />}
                  {status === "recording" ? "Pause" : "Resume"}
                </Button>
              )}
              {onStop && (
                <Button size="sm" onClick={onStop}>
                  <SquareIcon aria-hidden data-icon="inline-start" className="fill-current" />
                  Stop
                </Button>
              )}
            </div>
          )}
        </header>

        {status === "consent" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-stage p-4">
            <div className="my-auto">
              <MeetingConsent people={people} onStart={onStart} onAskAgain={onAskAgain} />
            </div>
          </div>
        ) : (
          <>
            <div className="flex shrink-0 justify-center px-3 pt-3 pb-1 @4xl/meeting:hidden">
              <ToggleGroup aria-label="View" value={[pane]} onValueChange={(value: string[]) => value[0] && setPane(value[0] as Pane)}>
                <ToggleGroupItem value="notes">Notes</ToggleGroupItem>
                <ToggleGroupItem value="transcript">Transcript</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="flex min-h-0 flex-1">
              <section aria-label="Notes" aria-busy={status === "writing" || undefined} className={cn("min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-stage p-3 pb-6 @4xl/meeting:flex @4xl/meeting:p-5", pane === "notes" ? "flex" : "hidden")}>
                <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
                  {status === "writing" && (
                    <p role="status" className="flex items-center gap-2 px-1 text-ui font-medium">
                      <StatusIcon aria-hidden status="running" className="size-4" />
                      Writing the notes from the transcript
                    </p>
                  )}
                  {status === "failed" && (
                    <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg bg-card p-3.5 shadow-ring">
                      <p role="alert" className="flex min-w-0 flex-1 basis-48 items-start gap-2 text-ui font-medium text-pretty">
                        <StatusIcon aria-hidden status="failed" className="mt-px size-4 shrink-0" />
                        The notes stopped halfway. The recording and the transcript are safe.
                      </p>
                      {onRetry && (
                        <Button size="sm" onClick={onRetry}>
                          Write them again
                        </Button>
                      )}
                    </div>
                  )}
                  {notes.length === 0 && status !== "writing" && status !== "failed" ? (
                    <p className="px-1 py-6 text-center text-ui font-normal text-pretty text-muted-foreground">{live ? "Notes appear here as soon as something is decided. Each one links to the moment it was said." : "Nothing was decided and nobody took a task. The transcript has every word."}</p>
                  ) : (
                    <MeetingNotesList
                      notes={notes}
                      people={people}
                      lines={lines}
                      open={opened?.note}
                      writing={status === "writing"}
                      sending={sending}
                      onOpen={hear}
                      onChange={onNotesChange && ((id, patch) => onNotesChange(notes.map((note) => (note.id === id ? { ...note, ...patch } : note))))}
                      onRemove={onNotesChange && removeNote}
                      onSendTasks={live ? undefined : onSendTasks}
                    />
                  )}
                </div>
              </section>
              <section aria-label="Transcript" className={cn("min-h-0 w-full min-w-0 flex-col @4xl/meeting:flex @4xl/meeting:w-[44%] @4xl/meeting:max-w-[520px] @4xl/meeting:shrink-0", pane === "transcript" ? "flex" : "hidden")}>
                <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto py-3">
                  {lines.length === 0 ? (
                    <p className="px-4 py-6 text-center text-ui font-normal text-pretty text-muted-foreground">{live ? "Listening. Words show up here a moment after they are said." : "Every line was removed from this recording."}</p>
                  ) : (
                    <MeetingTranscript
                      lines={lines}
                      people={people}
                      active={active}
                      marked={opened ? [opened.line] : []}
                      onSeek={
                        playable && onSeek
                          ? (seconds) => {
                              setOpened(null)
                              onSeek(seconds)
                              onPlayingChange?.(true)
                            }
                          : undefined
                      }
                      onRenamePerson={onRenamePerson}
                      onLineChange={onLineChange}
                      onLineRemove={onLineRemove && removeLine}
                    />
                  )}
                </div>
              </section>
            </div>
            {playable && onSeek && onPlayingChange && (
              <div className="shrink-0 shadow-[0_-1px_0_var(--border)]">
                <MeetingPlayer time={time} duration={duration} playing={playing} onPlayingChange={onPlayingChange} onSeek={onSeek} />
              </div>
            )}
          </>
        )}
      </Toaster>
    </div>
  )
}

export { MeetingNotes }
export type { MeetingNotesProps }
