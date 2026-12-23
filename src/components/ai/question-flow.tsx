"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"

type QuestionFlowOption = string | { label: string; description?: string }

type QuestionFlowQuestion = {
  id: string
  title: string
  description?: string
  options: QuestionFlowOption[]
  allowOther?: boolean
  /** Lets people pick several options. */
  multiple?: boolean
  /** The option used when the question is skipped. The card names it before anyone presses Skip. */
  defaultAnswer?: string
}

/** One string for each question. Several picks are joined with a comma. */
type QuestionFlowAnswers = Record<string, string | null>

/** The same answers with every pick on its own, and how each came about. */
type QuestionFlowDetails = Record<string, { picks: string[]; source: "chosen" | "default" | "skipped" }>

const OTHER = -1

function optionLabel(option: QuestionFlowOption) {
  return typeof option === "string" ? option : option.label
}

const rowClass =
  "relative flex min-h-10 w-full min-w-0 items-center gap-3 rounded-sm px-3 text-left outline-none transition-[background-color,box-shadow,scale] duration-[160ms] ease-out-soft hover:bg-wash focus-visible:shadow-focus active:scale-[0.99] data-[checked]:bg-wash data-[checked]:shadow-[inset_0_0_0_1.5px_var(--foreground)] motion-reduce:transition-none"

function PickBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-[18px] shrink-0 place-items-center rounded-xs transition-[background-color,box-shadow] duration-[160ms] motion-reduce:transition-none",
        checked ? "bg-primary text-primary-foreground" : "bg-track shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)]"
      )}
    >
      {checked && <CheckIcon strokeWidth={3} className="size-3" />}
    </span>
  )
}

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <span aria-hidden className="flex items-center gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            "block h-1.5 rounded-full transition-[width,background-color] duration-[260ms] ease-out-soft motion-reduce:transition-none",
            i === current ? "w-4 bg-foreground" : "w-1.5",
            i < current && "bg-foreground",
            i > current && "bg-rule"
          )}
        />
      ))}
    </span>
  )
}

type QuestionFlowProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  questions: QuestionFlowQuestion[]
  onComplete?: (answers: QuestionFlowAnswers, details: QuestionFlowDetails) => void
  stroke?: boolean
}

function QuestionFlow({ questions, onComplete, stroke = true, className, ...props }: QuestionFlowProps) {
  const reduce = useReducedMotion()
  const defaultId = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const rowRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const advancedQuestion = React.useRef<string | null>(null)
  const [index, setIndex] = React.useState(0)
  const [answers, setAnswers] = React.useState<QuestionFlowAnswers>({})
  const [details, setDetails] = React.useState<QuestionFlowDetails>({})
  const [selected, setSelected] = React.useState<number[]>([])
  const [otherText, setOtherText] = React.useState("")

  const question = questions[index]
  const finished = index >= questions.length
  const choiceCount = question ? question.options.length + (question.allowOther ? 1 : 0) : 0
  const multiple = question?.multiple ?? false
  const canContinue = selected.some((pick) => (pick === OTHER ? otherText.trim().length > 0 : pick < (question?.options.length ?? 0)))

  const advance = (picks: string[], source: QuestionFlowDetails[string]["source"]) => {
    if (advancedQuestion.current === question.id) return
    advancedQuestion.current = question.id
    const next = { ...answers, [question.id]: picks.length ? picks.join(", ") : null }
    const nextDetails = { ...details, [question.id]: { picks, source } }
    setAnswers(next)
    setDetails(nextDetails)
    setSelected([])
    setOtherText("")
    setIndex(index + 1)
    rootRef.current?.focus()
    if (index + 1 >= questions.length) onComplete?.(next, nextDetails)
  }

  const submit = () => {
    if (!canContinue) return
    const picks = question.options.flatMap((option, i) => (selected.includes(i) ? [optionLabel(option)] : []))
    if (selected.includes(OTHER) && otherText.trim()) picks.push(otherText.trim())
    advance(picks, "chosen")
  }
  const skip = () => (question.defaultAnswer ? advance([question.defaultAnswer], "default") : advance([], "skipped"))

  const select = (choice: number, focus = false) => {
    if (advancedQuestion.current === question.id) return
    const value = choice >= question.options.length ? OTHER : choice
    setSelected((now) => (!multiple ? [value] : now.includes(value) ? now.filter((pick) => pick !== value) : [...now, value]))
    if (focus && value !== OTHER) rowRefs.current[choice]?.focus()
  }

  if (finished) {
    return (
      <div
        ref={rootRef}
        tabIndex={-1}
        data-slot="question-flow"
        data-state="done"
        className={cn("flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-5 outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
        {...props}
      >
        <span className="flex items-center gap-2 text-label font-medium text-foreground">
          <CheckIcon aria-hidden className="size-4 text-ok" strokeWidth={2.5} />
          {questions.length === 1 ? "Answer sent" : `Answered ${questions.length} questions`}
        </span>
        <dl className="@container flex flex-col gap-1.5">
          {questions.map((q) => (
            <div key={q.id} className="flex min-w-0 flex-col gap-0.5 @sm:flex-row @sm:gap-3">
              <dt className="min-w-0 truncate text-ui font-medium text-muted-foreground @sm:w-1/2">{q.title}</dt>
              <dd className={cn("min-w-0 truncate text-ui font-medium", answers[q.id] ? "text-foreground" : "text-muted-foreground")}>
                {answers[q.id] ?? "Skipped"}
                {details[q.id]?.source === "default" && <span className="text-muted-foreground"> by default</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="group"
      aria-label={question.title}
      data-slot="question-flow"
      data-state="asking"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || event.target instanceof HTMLInputElement) return
        const digit = Number(event.key)
        if (Number.isInteger(digit) && digit >= 1 && digit <= Math.min(9, choiceCount)) {
          event.preventDefault()
          select(digit - 1, true)
          return
        }
        if (event.key !== "Enter") return
        const target = event.target as HTMLElement
        if (target.tagName === "BUTTON" && !["radio", "checkbox"].includes(target.getAttribute("role") ?? "")) return
        const row = rowRefs.current.indexOf(target as HTMLButtonElement)
        if (row >= 0 && !selected.includes(row)) return
        event.preventDefault()
        submit()
      }}
      className={cn("flex w-full min-w-0 flex-col gap-4 rounded-lg bg-card p-5 outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
      {...props}
    >
      {questions.length > 1 && (
        <div className="flex items-center gap-2.5">
          <StepDots total={questions.length} current={index} />
          <span className="text-caption font-medium text-muted-foreground tabular-nums">
            {index + 1} of {questions.length}
          </span>
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={question.id}
          className="flex min-w-0 flex-col gap-3"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex flex-col gap-1">
            <p className="text-title font-medium text-foreground">{question.title}</p>
            {question.description && <p className="text-ui font-normal text-muted-foreground">{question.description}</p>}
            {multiple && <p className="text-ui font-normal text-muted-foreground">Choose any that apply.</p>}
          </div>
          <div
            role={multiple ? "group" : "radiogroup"}
            aria-label={question.title}
            className="flex flex-col gap-1"
            onKeyDown={(event) => {
              const direction = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
              if (!direction || event.defaultPrevented) return
              const at = rowRefs.current.indexOf(event.target as HTMLButtonElement)
              if (at < 0) return
              event.preventDefault()
              const to = (at + direction + choiceCount) % choiceCount
              if (multiple) rowRefs.current[to]?.focus()
              else select(to, true)
            }}
          >
            {question.options.map((option, i) => {
              const checked = selected.includes(i)
              const description = typeof option === "string" ? undefined : option.description
              return (
                <button
                  key={i}
                  ref={(node) => {
                    rowRefs.current[i] = node
                  }}
                  type="button"
                  role={multiple ? "checkbox" : "radio"}
                  aria-checked={checked}
                  aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
                  tabIndex={multiple || checked || (selected.length === 0 && i === 0) ? 0 : -1}
                  data-checked={checked || undefined}
                  onClick={() => select(i)}
                  className={rowClass}
                >
                  {i < 9 && <Kbd>{i + 1}</Kbd>}
                  {/* The description sits beside the label, or drops under it when the row is too narrow. */}
                  <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 py-2">
                    <span className="min-w-0 text-ui font-medium text-foreground">{optionLabel(option)}</span>
                    {description && <span className="max-w-full min-w-24 truncate text-caption font-medium text-muted-foreground">{description}</span>}
                  </span>
                  {question.defaultAnswer === optionLabel(option) && <Badge variant="wash">Default</Badge>}
                  {multiple ? (
                    <PickBox checked={checked} />
                  ) : (
                    <CheckIcon
                      aria-hidden
                      strokeWidth={2.5}
                      className={cn(
                        "size-4 shrink-0 transition-[opacity,scale] duration-[160ms] ease-pop motion-reduce:transition-none",
                        checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
                      )}
                    />
                  )}
                </button>
              )
            })}
            {question.allowOther &&
              (selected.includes(OTHER) ? (
                <div data-checked className={cn(rowClass, "hover:bg-wash")}>
                  {choiceCount <= 9 && <Kbd>{choiceCount}</Kbd>}
                  <Input
                    autoFocus
                    aria-label="Other answer"
                    placeholder="Type your answer"
                    value={otherText}
                    onChange={(event) => setOtherText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.nativeEvent.isComposing || event.keyCode === 229) return
                      if (event.key === "Enter") {
                        event.preventDefault()
                        submit()
                      }
                      if (event.key === "Escape") {
                        event.preventDefault()
                        setSelected((now) => now.filter((pick) => pick !== OTHER))
                        rootRef.current?.focus()
                      }
                    }}
                    className="h-9 flex-1 rounded-none bg-transparent px-0 text-title shadow-none hover:bg-transparent focus-visible:shadow-none md:text-ui"
                  />
                </div>
              ) : (
                <button
                  ref={(node) => {
                    rowRefs.current[question.options.length] = node
                  }}
                  type="button"
                  role={multiple ? "checkbox" : "radio"}
                  aria-checked={false}
                  aria-keyshortcuts={choiceCount <= 9 ? String(choiceCount) : undefined}
                  tabIndex={multiple || question.options.length === 0 ? 0 : -1}
                  onClick={() => select(question.options.length)}
                  className={rowClass}
                >
                  {choiceCount <= 9 && <Kbd>{choiceCount}</Kbd>}
                  <span className="flex-1 py-2 text-ui font-medium text-muted-foreground">Other</span>
                  {multiple && <PickBox checked={false} />}
                </button>
              ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center justify-end gap-2">
        {question.defaultAnswer && (
          <p id={defaultId} className="min-w-0 flex-1 text-caption text-muted-foreground">
            Skip to use {question.defaultAnswer}.
          </p>
        )}
        <Button variant="ghost" size="sm" aria-describedby={question.defaultAnswer ? defaultId : undefined} onClick={skip}>
          Skip
        </Button>
        <Button size="sm" disabled={!canContinue} onClick={submit}>
          {index === questions.length - 1 ? "Send" : "Continue"}
        </Button>
      </div>
    </div>
  )
}

export { QuestionFlow, StepDots }
export type { QuestionFlowProps, QuestionFlowQuestion, QuestionFlowOption, QuestionFlowAnswers, QuestionFlowDetails }
