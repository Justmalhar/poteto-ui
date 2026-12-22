"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CircleCheckBigIcon, FlagIcon, ScaleIcon, SkipForwardIcon, StickyNoteIcon, Undo2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type AnnotationCriterion = {
  id: string
  label: string
  /** What the grader should ask themselves. */
  hint?: string
  /** Words for each score, worst first. Two to nine of them, one per number key. */
  levels: string[]
}

type AnnotationGrade = {
  /** Scores by criterion id, starting at 1. */
  scores: Record<string, number>
  note?: string
  flagged?: boolean
}

type AnnotationItem = {
  id: string
  question: string
  answer: React.ReactNode
  /** Where it came from, such as "Billing agent, yesterday". */
  source?: string
  /** What another grader already gave. It stays hidden until this grade is saved. */
  other?: AnnotationGrade & { grader: string }
}

type AnnotationChoice = "mine" | "theirs" | "third"

type AnnotationQueueProps = Omit<DashboardPanelProps, "title" | "children" | "onKeyDown"> & {
  title?: React.ReactNode
  items: AnnotationItem[]
  criteria: AnnotationCriterion[]
  /** Answers already graded in this set before this visit. */
  gradedBefore?: number
  /** Grades already given to these items, in order. Only a disagreement on the last one still asks. */
  defaultGrades?: (AnnotationGrade & { id: string })[]
  /** A grade in progress for the first open answer, so a reload loses nothing. */
  defaultDraft?: AnnotationGrade
  /** Two scores this far apart count as a disagreement. */
  disagreeAt?: number
  onGrade?: (item: AnnotationItem, grade: AnnotationGrade) => void
  onSkip?: (item: AnnotationItem) => void
  /** Takes back the last grade or skip, with its resolution if it had one. */
  onUndo?: (item: AnnotationItem) => void
  /** What happens to an answer two graders scored differently. */
  onResolve?: (item: AnnotationItem, choice: AnnotationChoice) => void
  /** Shown when the queue is done, such as a link to the finished set. */
  doneAction?: React.ReactNode
}

type Entry = { id: string; grade?: AnnotationGrade; choice?: AnnotationChoice }

const EMPTY: AnnotationGrade = { scores: {} }
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

// Writing goes on where the note ends.
const focusNote = (note: HTMLTextAreaElement | null) => {
  note?.focus()
  note?.setSelectionRange(note.value.length, note.value.length)
}

function AnnotationQueue({
  title = "Grade answers",
  items,
  criteria,
  gradedBefore = 0,
  defaultGrades = [],
  defaultDraft = EMPTY,
  disagreeAt = 2,
  onGrade,
  onSkip,
  onUndo,
  onResolve,
  doneAction,
  className,
  state,
  ...props
}: AnnotationQueueProps) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLElement>(null)
  const noteRef = React.useRef<HTMLTextAreaElement>(null)
  const [entries, setEntries] = React.useState<Entry[]>(() => defaultGrades.map(({ id, ...grade }) => ({ id, grade })))
  const [grade, setGrade] = React.useState<AnnotationGrade>(defaultDraft)
  const [picked, setPicked] = React.useState<string | null>(null)
  const [noteOpen, setNoteOpen] = React.useState(false)
  const [said, setSaid] = React.useState("")

  const apart = (item: AnnotationItem, mine: AnnotationGrade) => criteria.filter(({ id }) => item.other && Math.abs((mine.scores[id] ?? 0) - (item.other.scores[id] ?? 0)) >= disagreeAt)
  const itemOf = (id?: string) => items.find((item) => item.id === id)
  const last = entries.at(-1)
  const lastItem = itemOf(last?.id)
  // A disagreement holds the queue until someone says which grade counts.
  const split = last?.grade && !last.choice && lastItem && onResolve && apart(lastItem, last.grade).length ? { item: lastItem, mine: last.grade, on: apart(lastItem, last.grade) } : undefined
  const handled = new Set(entries.map((entry) => entry.id))
  const current = split ? undefined : items.find((item) => !handled.has(item.id))
  const graded = entries.filter((entry) => entry.grade)
  const skipped = entries.length - graded.length
  const total = items.length + gradedBefore
  const complete = criteria.every(({ id }) => grade.scores[id])
  const active = criteria.find(({ id }) => id === picked) ?? criteria.find(({ id }) => !grade.scores[id]) ?? criteria.at(-1)

  React.useEffect(() => {
    if (noteOpen) focusNote(noteRef.current)
  }, [noteOpen])

  // The pressed control often goes away, so the panel keeps the focus and the keys keep working.
  const keepFocus = () => {
    if (root.current?.contains(document.activeElement)) root.current.focus({ preventScroll: true })
  }
  const reset = (next: AnnotationGrade = EMPTY) => {
    setGrade(next)
    setPicked(null)
    setNoteOpen(false)
  }
  const score = (criterion: AnnotationCriterion, value: number) => {
    const scores = { ...grade.scores, [criterion.id]: value }
    setGrade({ ...grade, scores })
    // The next unscored line takes over. Once all are scored, the last one touched stays, so a slip is one key to fix.
    setPicked(criteria.every(({ id }) => scores[id]) ? criterion.id : null)
    setSaid(`${criterion.label}: ${value}, ${criterion.levels[value - 1]}`)
  }
  const save = () => {
    if (!current || !complete) return
    keepFocus()
    const done = { ...grade, note: grade.note?.trim() || undefined }
    const differs = onResolve && apart(current, done).length > 0
    setEntries((all) => [...all, { id: current.id, grade: done }])
    setSaid(differs ? `Saved. You and ${current.other!.grader} disagree.` : current.other ? `Saved. ${current.other.grader} agrees.` : "Saved")
    reset()
    onGrade?.(current, done)
  }
  const skip = () => {
    if (!current) return
    keepFocus()
    setEntries((all) => [...all, { id: current.id }])
    setSaid("Skipped")
    reset()
    onSkip?.(current)
  }
  const undo = () => {
    if (!last || !lastItem) return
    keepFocus()
    setEntries((all) => all.slice(0, -1))
    setSaid(last.grade ? "Grade taken back" : "Skip taken back")
    reset(last.grade)
    onUndo?.(lastItem)
  }
  const openNote = () => {
    setNoteOpen(true)
    focusNote(noteRef.current)
  }
  const flag = () => {
    setGrade({ ...grade, flagged: !grade.flagged })
    setSaid(grade.flagged ? "Flag removed" : "Flagged for a lead")
  }
  const resolve = (choice: AnnotationChoice) => {
    if (!split) return
    keepFocus()
    setEntries((all) => all.map((entry) => (entry.id === split.item.id ? { ...entry, choice } : entry)))
    setSaid({ mine: "Your grade counts", theirs: `${split.item.other!.grader}'s grade counts`, third: "Sent to a third grader" }[choice])
    onResolve?.(split.item, choice)
  }
  const step = (by: number) => {
    const index = criteria.findIndex(({ id }) => id === active?.id)
    setPicked(criteria[Math.max(0, Math.min(criteria.length - 1, index + by))].id)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (target === noteRef.current) {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        save()
      } else if (event.key === "Escape") {
        event.preventDefault()
        root.current?.focus({ preventScroll: true })
        setNoteOpen(false)
      }
      return
    }
    if (event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing || target.closest("input, textarea, select, [contenteditable]")) return
    const key = event.key.toLowerCase()
    const run = (action: () => void) => {
      event.preventDefault()
      action()
    }
    if (key === "u") return run(undo)
    if (split) {
      const choice = ({ m: "mine", t: "theirs", a: "third" } as const)[key]
      return choice && run(() => resolve(choice))
    }
    if (!current || !active) return
    if (/^[1-9]$/.test(key) && Number(key) <= active.levels.length) return run(() => score(active, Number(key)))
    if (key === "enter" && !target.closest("button, a")) return run(save)
    const action = { s: skip, f: flag, n: openNote, arrowdown: () => step(1), arrowup: () => step(-1) }[key]
    if (action) run(action)
  }

  const slide = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, x: reduce ? 0 : -24, transition: { duration: 0.16, ease: [0.55, 0, 0.75, 0.4] as const } },
    transition: reduce ? { duration: 0.16, y: { duration: 0 } } : { duration: 0.26, ease: [0.22, 1, 0.36, 1] as const },
  }
  const shown = split?.item ?? current
  const shared = graded.flatMap((entry) => (itemOf(entry.id)?.other ? [apart(itemOf(entry.id)!, entry.grade!).length === 0] : []))
  const agreed = shared.filter(Boolean).length

  return (
    <DashboardPanel
      ref={root}
      title={title}
      action={<span className="text-caption text-muted-foreground tabular-nums">{gradedBefore + graded.length} of {total} graded</span>}
      state={state ?? (items.length ? undefined : { type: "empty", title: "Nothing to grade", description: "New answers land here when they are sampled for review." })}
      tabIndex={0}
      aria-keyshortcuts="1 2 3 4 5 Enter S F N U"
      onKeyDown={onKeyDown}
      className={cn("focus-visible:shadow-focus", className)}
      {...props}
    >
      <Progress value={((gradedBefore + graded.length) / Math.max(total, 1)) * 100} aria-label="Graded" />
      {shown ? (
        <div className="grid min-w-0 items-start gap-x-6 gap-y-4 pt-1 @2xl/panel:grid-cols-[minmax(0,1fr)_17.5rem]">
          <div className="relative min-w-0 @2xl/panel:min-h-80">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.article key={shown.id} {...slide} aria-label={shown.question} className="flex min-w-0 flex-col gap-3">
                {shown.source && <p className="text-caption text-muted-foreground">{shown.source}</p>}
                <p className="ml-auto max-w-[85%] rounded-lg bg-wash px-3.5 py-2.5 text-label font-normal text-pretty wrap-break-word">{shown.question}</p>
                <div className="text-prose text-pretty wrap-break-word whitespace-pre-line">{shown.answer}</div>
              </motion.article>
            </AnimatePresence>
          </div>
          {split ? (
            <Split split={split} criteria={criteria} onResolve={resolve} />
          ) : (
            <div className="flex min-w-0 flex-col gap-3">
              <div className="-mx-2 flex flex-col gap-1">
                {criteria.map((criterion) => (
                  <Rubric key={criterion.id} criterion={criterion} value={grade.scores[criterion.id]} active={criterion.id === active?.id} onScore={(value) => score(criterion, value)} />
                ))}
              </div>
              {noteOpen || grade.note ? (
                <Textarea
                  ref={noteRef}
                  aria-label="Note"
                  placeholder="What should the next reader know?"
                  value={grade.note ?? ""}
                  onChange={(event) => setGrade({ ...grade, note: event.target.value })}
                  className="min-h-16"
                />
              ) : null}
              <div className="flex flex-wrap items-center gap-1.5">
                <Button size="sm" className="flex-1" disabled={!complete} onClick={save}>
                  Save and next
                  <Kbd className="-mr-1 bg-primary-foreground/15 text-primary-foreground pointer-coarse:hidden">Enter</Kbd>
                </Button>
                <Button size="sm" variant="secondary" onClick={skip}>
                  <SkipForwardIcon aria-hidden data-icon="inline-start" />
                  Skip
                  <Hint>S</Hint>
                </Button>
              </div>
              <div className="-mt-1 -ml-2 flex flex-wrap items-center gap-1">
                <Button size="sm" variant="ghost" onClick={openNote}>
                  <StickyNoteIcon aria-hidden data-icon="inline-start" />
                  Note
                  <Hint>N</Hint>
                </Button>
                <Button size="sm" variant="ghost" aria-pressed={!!grade.flagged} onClick={flag} className="aria-pressed:bg-[color-mix(in_srgb,var(--pt-warn)_16%,var(--card))]">
                  <FlagIcon aria-hidden data-icon="inline-start" className={cn(grade.flagged && "fill-current")} />
                  {grade.flagged ? "Flagged" : "Flag"}
                  <Hint>F</Hint>
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <motion.div initial={slide.initial} animate={slide.animate} transition={slide.transition} className="flex flex-col items-center gap-4 py-10 text-center">
          <CircleCheckBigIcon aria-hidden className="size-8 text-ok" />
          <div className="max-w-80">
            <h3 className="text-title font-medium">{skipped ? `${plural(skipped, "answer")} left` : "All graded"}</h3>
            <p className="mt-1 text-ui font-normal text-pretty text-muted-foreground tabular-nums">
              You graded {plural(graded.length, "answer")}{graded.some((entry) => entry.grade!.flagged) ? ` and flagged ${graded.filter((entry) => entry.grade!.flagged).length}` : ""}.
              {shared.length > 0 && ` You and the other grader agreed on ${agreed} of ${shared.length} you share.`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 empty:hidden">
            {skipped > 0 && (
              <Button
                size="sm"
                variant={doneAction ? "secondary" : "default"}
                onClick={() => {
                  keepFocus()
                  setEntries(graded)
                  setSaid("Back to the skipped answers")
                }}
              >
                Go back to {plural(skipped, "skipped answer")}
              </Button>
            )}
            {doneAction}
          </div>
        </motion.div>
      )}
      <div className="flex min-h-7 items-center justify-between gap-2 border-t border-border pt-3 text-caption text-muted-foreground">
        <p aria-live="polite" className="min-w-0 truncate">
          {said || (current && <span className="pointer-coarse:hidden">Press a number to score</span>)}
        </p>
        <Button size="xs" variant="ghost" disabled={!last} onClick={undo} className="shrink-0">
          <Undo2Icon aria-hidden data-icon="inline-start" />
          Undo
          <Hint>U</Hint>
        </Button>
      </div>
    </DashboardPanel>
  )
}

const Hint = ({ children }: { children: string }) => <Kbd className="-mr-1 pointer-coarse:hidden">{children}</Kbd>

function Rubric({ criterion, value, active, onScore }: { criterion: AnnotationCriterion; value?: number; active: boolean; onScore: (value: number) => void }) {
  const id = React.useId()
  return (
    <div role="group" aria-labelledby={id} data-active={active || undefined} className="rounded-sm px-2 py-2 transition-colors duration-[160ms] data-active:bg-wash-faint motion-reduce:transition-none">
      <div className="flex items-baseline justify-between gap-3">
        <p id={id} className="text-ui font-medium">{criterion.label}</p>
        <p className="truncate text-caption text-muted-foreground">{value ? criterion.levels[value - 1] : criterion.hint}</p>
      </div>
      <div className="mt-1.5 flex gap-1">
        {criterion.levels.map((level, i) => (
          <button
            key={level}
            type="button"
            title={level}
            aria-pressed={value === i + 1}
            aria-label={`${i + 1}, ${level}`}
            onClick={() => onScore(i + 1)}
            className="press h-8 min-w-0 flex-1 rounded-xs bg-wash text-ui font-medium tabular-nums outline-none hover:bg-wash-firm focus-visible:shadow-focus in-data-active:not-aria-pressed:not-focus-visible:bg-card in-data-active:not-aria-pressed:not-focus-visible:shadow-ring in-data-active:not-aria-pressed:hover:bg-wash aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:active:scale-100 pointer-coarse:h-11"
          >
            {i + 1}
            {criterion.levels.length <= 3 && <span className="ml-1.5 font-normal opacity-76">{level}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

function Split({ split: { item, mine, on }, criteria, onResolve }: { split: { item: AnnotationItem; mine: AnnotationGrade; on: AnnotationCriterion[] }; criteria: AnnotationCriterion[]; onResolve: (choice: AnnotationChoice) => void }) {
  const other = item.other!
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <ScaleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warn" />
        <div>
          <h3 className="text-label font-medium text-pretty">You and {other.grader} disagree</h3>
          <p className="mt-0.5 text-caption text-pretty text-muted-foreground">On {on.map((criterion) => criterion.label.toLowerCase()).join(" and ")}. Which grade counts?</p>
        </div>
      </div>
      <table className="w-full table-fixed text-ui">
        <thead>
          <tr className="text-caption text-muted-foreground">
            <th scope="col" className="w-[44%] pb-1 text-left font-medium"><span className="sr-only">Score</span></th>
            <th scope="col" className="truncate pb-1 text-left font-medium">You</th>
            <th scope="col" className="truncate pb-1 text-left font-medium">{other.grader}</th>
          </tr>
        </thead>
        <tbody>
          {criteria.map((criterion) => {
            const differs = on.includes(criterion)
            return (
              <tr key={criterion.id} className="border-t border-border align-top">
                <th scope="row" className={cn("py-2 pr-2 text-left font-normal", differs ? "font-medium" : "text-muted-foreground")}>{criterion.label}</th>
                {[mine, other].map((grade, i) => (
                  <td key={i} className={cn("py-2 pr-1", !differs && "text-muted-foreground")}>
                    <span className="font-medium tabular-nums">{grade.scores[criterion.id] ?? "None"}</span>
                    {differs && grade.scores[criterion.id] && <span className="block text-caption text-pretty text-muted-foreground">{criterion.levels[grade.scores[criterion.id] - 1]}</span>}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      {other.note && (
        <p className="rounded-sm bg-wash-faint px-3 py-2.5 text-ui font-normal text-pretty">
          <span className="block text-caption text-muted-foreground">Note from {other.grader}</span>
          {other.note}
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <Button size="sm" variant="secondary" onClick={() => onResolve("mine")}>Keep mine<Hint>M</Hint></Button>
        <Button size="sm" variant="secondary" onClick={() => onResolve("theirs")}>Take {other.grader}&apos;s<Hint>T</Hint></Button>
        <Button size="sm" variant="ghost" onClick={() => onResolve("third")}>Ask a third grader<Hint>A</Hint></Button>
      </div>
    </div>
  )
}

export { AnnotationQueue }
export type { AnnotationChoice, AnnotationCriterion, AnnotationGrade, AnnotationItem, AnnotationQueueProps }
