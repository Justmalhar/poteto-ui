"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { clock, proofOf, type MeetingNote, type MeetingNoteKind, type MeetingPerson, type TranscriptLine } from "@/components/templates/meeting-notes-data"
import { Face, LineEditor } from "@/components/templates/meeting-notes-parts"

const GROUPS: { kind: MeetingNoteKind; title: string }[] = [
  { kind: "decision", title: "Decisions" },
  { kind: "task", title: "Tasks" },
  { kind: "point", title: "What was said" },
  { kind: "question", title: "Still open" },
]

function Owner({ note, people, onChange }: { note: MeetingNote; people: MeetingPerson[]; onChange?: (owner?: string) => void }) {
  const owner = people.find((person) => person.id === note.owner)
  const label = (
    <>
      {owner && <Face person={owner} className="size-5" />}
      <span className="min-w-0 truncate">{owner?.name ?? "No owner"}</span>
    </>
  )
  if (!onChange) return <span className="inline-flex min-w-0 items-center gap-1.5 text-caption font-medium text-muted-foreground">{label}</span>
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="secondary" size="xs" aria-label={owner ? `Owner: ${owner.name}. Change` : `Choose who does: ${note.text}`} className={cn("max-w-full min-w-0", owner && "ps-0.5")}>
            {owner ? label : "Who does this?"}
            <ChevronDownIcon aria-hidden data-icon="inline-end" className="text-ink-3" />
          </Button>
        }
      />
      <DropdownMenuContent className="w-52">
        <DropdownMenuRadioGroup value={note.owner ?? ""} onValueChange={(value: string) => onChange(value || undefined)}>
          {people.map((person) => (
            <DropdownMenuRadioItem key={person.id} value={person.id} closeOnClick>
              {person.name}
            </DropdownMenuRadioItem>
          ))}
          <DropdownMenuRadioItem value="" closeOnClick>
            Nobody yet
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type RowProps = {
  note: MeetingNote
  people: MeetingPerson[]
  lines: TranscriptLine[]
  open: boolean
  onOpen?: (line: TranscriptLine, note: MeetingNote) => void
  onChange?: (patch: Partial<MeetingNote>) => void
  onRemove?: () => void
}

function NoteRow({ note, people, lines, open, onOpen, onChange, onRemove }: RowProps) {
  const [editing, setEditing] = React.useState(false)
  const more = React.useRef<HTMLButtonElement>(null)
  const leaving = React.useRef(false)
  const proof = proofOf(note, lines)
  const task = note.kind === "task"

  return (
    <li data-note={note.id} className={cn("group/note flex min-w-0 items-start gap-2.5 rounded-sm px-2.5 py-2 transition-[background-color] duration-[220ms] motion-reduce:transition-none", open && "bg-wash-faint")}>
      {task && <Checkbox className="mt-0.5" checked={!!note.done} disabled={!onChange} aria-label={`Done: ${note.text}`} onCheckedChange={(done) => onChange?.({ done })} />}
      {editing && onChange ? (
        <LineEditor
          label="Note"
          value={note.text}
          hint="Your words stay when the notes are written again."
          onSave={(text) => onChange({ text, edited: true })}
          onClose={() => {
            setEditing(false)
            requestAnimationFrame(() => more.current?.focus({ preventScroll: true }))
          }}
        />
      ) : (
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className={cn("text-label font-normal text-pretty wrap-break-word", note.done && "text-muted-foreground line-through decoration-from-font")}>{note.text}</p>
            <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-caption font-medium text-muted-foreground">
              {task && <Owner note={note} people={people} onChange={onChange && ((owner) => onChange({ owner }))} />}
              {task && note.due && <span className="px-1 tabular-nums">{note.due}</span>}
              {proof.map((line) => {
                const name = people.find((person) => person.id === line.person)?.name ?? "Unknown voice"
                return onOpen ? (
                  <Button key={line.id} variant="ghost" size="xs" aria-label={`Hear ${name} at ${clock(line.start)}`} onClick={() => onOpen(line, note)} className="px-2 text-muted-foreground tabular-nums shadow-ring-inset hover:text-foreground">
                    {clock(line.start)}
                  </Button>
                ) : (
                  <span key={line.id} className="tabular-nums">
                    {clock(line.start)}
                  </span>
                )
              })}
              {proof.length === 0 && (
                <span className="inline-flex min-w-0 items-center gap-1.5 text-foreground">
                  <StatusIcon aria-hidden status="warning" className="size-3.5 shrink-0" />
                  Nobody says this in the transcript
                </span>
              )}
              {note.edited && <span className="px-1">Edited by you</span>}
            </div>
          </div>
          {(onChange || onRemove) && (
            <DropdownMenu
              onOpenChange={(next) => {
                if (next) leaving.current = false
              }}
            >
              <DropdownMenuTrigger
                render={
                  <Button ref={more} variant="ghost" size="icon-xs" aria-label={`Edit or remove: ${note.text}`} className="text-ink-3 opacity-0 transition-opacity group-focus-within/note:opacity-100 group-hover/note:opacity-100 hover:text-foreground aria-expanded:opacity-100 pointer-coarse:opacity-100">
                    <EllipsisIcon aria-hidden />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-40" finalFocus={() => !leaving.current}>
                {onChange && (
                  <DropdownMenuItem
                    onClick={() => {
                      leaving.current = true
                      setEditing(true)
                    }}
                  >
                    <PencilIcon aria-hidden />
                    Edit
                  </DropdownMenuItem>
                )}
                {onRemove && (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => {
                      leaving.current = true
                      onRemove()
                    }}
                  >
                    <Trash2Icon aria-hidden />
                    Remove
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </>
      )}
    </li>
  )
}

type MeetingNotesListProps = {
  notes: MeetingNote[]
  people: MeetingPerson[]
  lines: TranscriptLine[]
  /** The note whose moment was opened last. */
  open?: string
  /** More notes are on their way. */
  writing?: boolean
  sending?: "sending" | "sent" | "failed"
  onOpen?: (line: TranscriptLine, note: MeetingNote) => void
  onChange?: (note: string, patch: Partial<MeetingNote>) => void
  onRemove?: (note: MeetingNote) => void
  onSendTasks?: () => void
}

function MeetingNotesList({ notes, people, lines, open, writing, sending, onOpen, onChange, onRemove, onSendTasks }: MeetingNotesListProps) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {GROUPS.map(({ kind, title }) => {
        const items = notes.filter((note) => note.kind === kind)
        if (items.length === 0) return null
        const ownerless = kind === "task" ? items.filter((note) => !note.owner && !note.done).length : 0
        return (
          <section key={kind} aria-label={title} className="rounded-lg bg-card p-1.5 shadow-ring">
            <div className="flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1">
              <h2 className="flex-auto text-ui font-medium">{title}</h2>
              {kind === "task" && onSendTasks && !writing && (
                <>
                  <p role="status" className="text-caption font-medium text-muted-foreground">
                    {sending === "failed" ? "Not sent. Nobody got a task." : ownerless > 0 ? `${ownerless} without an owner` : ""}
                  </p>
                  <Button variant="secondary" size="sm" loading={sending === "sending"} focusableWhenDisabled disabled={ownerless > 0 || sending === "sending" || sending === "sent"} className={cn(ownerless > 0 && "opacity-50")} onClick={onSendTasks}>
                    {sending === "sent" && <CheckIcon aria-hidden data-icon="inline-start" />}
                    {sending === "sent" ? "Sent to owners" : sending === "failed" ? "Send again" : "Send to owners"}
                  </Button>
                </>
              )}
            </div>
            <ul className="flex flex-col">
              {items.map((note) => (
                <NoteRow
                  key={note.id}
                  note={note}
                  people={people}
                  lines={lines}
                  open={open === note.id}
                  onOpen={onOpen}
                  onChange={onChange && ((patch) => onChange(note.id, patch))}
                  onRemove={onRemove && (() => onRemove(note))}
                />
              ))}
            </ul>
          </section>
        )
      })}
      {writing && (
        <div aria-hidden className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-3 w-3/4 rounded-full" />
        </div>
      )}
    </div>
  )
}

export { MeetingNotesList }
