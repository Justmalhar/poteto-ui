"use client"

import * as React from "react"
import { EllipsisIcon, PencilIcon, PlayIcon, Trash2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { clock, type MeetingPerson, type TranscriptLine } from "@/components/templates/meeting-notes-data"
import { Face, LineEditor } from "@/components/templates/meeting-notes-parts"

function Speaker({ person, name, count, onRename }: { person?: MeetingPerson; name: string; count: number; onRename?: (name: string) => void }) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const label = <span className={cn("truncate text-ui font-medium", person?.unknown && "text-muted-foreground")}>{name}</span>
  if (!onRename) return label
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant={person?.unknown ? "secondary" : "ghost"} size="xs" aria-label={person?.unknown ? `Who is ${name}?` : `Rename ${name}`} className={cn("min-w-0 text-ui", !person?.unknown && "-mx-2.5")}>
            {person?.unknown ? `Who is ${name}?` : label}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-72">
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            const next = String(new FormData(event.currentTarget).get("name")).trim()
            if (!next) return
            setOpen(false)
            if (next !== name) onRename(next)
          }}
        >
          <Field>
            <FieldLabel htmlFor={id}>Name</FieldLabel>
            <Input id={id} name="name" autoFocus autoComplete="off" required defaultValue={person?.unknown ? "" : name} placeholder="Who is speaking" aria-describedby={`${id}-hint`} />
            <FieldDescription id={`${id}-hint`}>Changes {count === 1 ? "one line" : `all ${count} lines`} and every task of this voice.</FieldDescription>
          </Field>
          <Button type="submit" size="sm" className="self-start">
            Rename everywhere
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

/** The words the model may have misheard get a dotted line, and nothing else in the text moves. */
function Words({ line }: { line: TranscriptLine }) {
  const at = line.unsure ? line.text.indexOf(line.unsure) : -1
  if (!line.unsure || at < 0) return <>{line.text}</>
  return (
    <>
      {line.text.slice(0, at)}
      <span className="underline decoration-dotted decoration-from-font underline-offset-4">
        {line.unsure}
        <span className="sr-only"> (may be misheard)</span>
      </span>
      {line.text.slice(at + line.unsure.length)}
    </>
  )
}

type TranscriptActions = {
  /** Change the name of a voice in every line and every note. */
  onRenamePerson?: (person: string, name: string) => void
  onLineChange?: (line: string, text: string) => void
  /** Take a line and its sound out of the recording. */
  onLineRemove?: (line: string) => void
}

type MeetingTranscriptProps = TranscriptActions & {
  lines: TranscriptLine[]
  people: MeetingPerson[]
  /** The line under the play head. */
  active?: string
  /** Lines behind the note that was pressed last. */
  marked: string[]
  onSeek?: (seconds: number) => void
}

function MeetingTranscript({ lines, people, active, marked, onSeek, onRenamePerson, onLineChange, onLineRemove }: MeetingTranscriptProps) {
  const [editing, setEditing] = React.useState<string | null>(null)
  const list = React.useRef<HTMLOListElement>(null)
  // The menu hands focus back to its button, except when the button is about to go.
  const leaving = React.useRef(false)
  const byId = new Map(people.map((person) => [person.id, person]))

  const close = (id: string) => {
    setEditing(null)
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(id)}"] [data-more]`)?.focus({ preventScroll: true }))
  }

  return (
    <ol ref={list} className="flex flex-col px-2">
      {lines.map((line, i) => {
        const person = byId.get(line.person)
        const name = person?.name ?? "Unknown voice"
        const starts = lines[i - 1]?.person !== line.person
        const on = active === line.id
        return (
          <li key={line.id} data-line={line.id} className={cn("group/line flex min-w-0 flex-col", starts && i > 0 && "pt-3")}>
            {starts && (
              <div className="flex min-h-7 min-w-0 items-center gap-2 px-2">
                <Face person={person} />
                <Speaker person={person} name={name} count={lines.filter((entry) => entry.person === line.person).length} onRename={onRenamePerson && ((next) => onRenamePerson(line.person, next))} />
              </div>
            )}
            <div
              className={cn(
                "flex min-w-0 items-start gap-1.5 rounded-sm py-1.5 ps-2 pe-1 transition-[background-color] duration-[220ms] motion-reduce:transition-none",
                (on || marked.includes(line.id)) && "bg-wash"
              )}
            >
              {editing === line.id && onLineChange ? (
                <LineEditor label={`What ${name} said at ${clock(line.start)}`} value={line.text} hint="The recording stays as it is." onSave={(text) => onLineChange(line.id, text)} onClose={() => close(line.id)} />
              ) : (
                <>
                  {onSeek ? (
                    <Button variant="ghost" size="xs" aria-label={`Play from ${clock(line.start)}`} aria-current={on || undefined} onClick={() => onSeek(line.start)} className="w-11 px-0 text-muted-foreground tabular-nums hover:text-foreground">
                      <PlayIcon aria-hidden className="absolute hidden fill-current group-hover/button:block" />
                      <span className="group-hover/button:opacity-0">{clock(line.start)}</span>
                    </Button>
                  ) : (
                    <span className="w-11 shrink-0 pt-1 text-center text-caption font-medium text-muted-foreground tabular-nums">{clock(line.start)}</span>
                  )}
                  <p className={cn("min-w-0 flex-1 py-0.5 text-label font-normal text-pretty wrap-break-word", line.live && "text-muted-foreground")}>
                    <Words line={line} />
                    {line.edited && <span className="ms-1.5 text-caption font-medium text-muted-foreground">Corrected</span>}
                  </p>
                  {(onLineChange || onLineRemove) && !line.live && (
                    <DropdownMenu
                      onOpenChange={(open) => {
                        if (open) leaving.current = false
                      }}
                    >
                      <DropdownMenuTrigger
                        render={
                          <Button data-more variant="ghost" size="icon-xs" aria-label={`Correct or remove the line at ${clock(line.start)}`} className="text-ink-3 opacity-0 transition-opacity group-focus-within/line:opacity-100 group-hover/line:opacity-100 hover:text-foreground aria-expanded:opacity-100 pointer-coarse:opacity-100">
                            <EllipsisIcon aria-hidden />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-44" finalFocus={() => !leaving.current}>
                        {onLineChange && (
                          <DropdownMenuItem
                            onClick={() => {
                              leaving.current = true
                              setEditing(line.id)
                            }}
                          >
                            <PencilIcon aria-hidden />
                            Correct it
                          </DropdownMenuItem>
                        )}
                        {onLineRemove && (
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => {
                              leaving.current = true
                              onLineRemove(line.id)
                            }}
                          >
                            <Trash2Icon aria-hidden />
                            Remove line
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { MeetingTranscript }
export type { TranscriptActions }
