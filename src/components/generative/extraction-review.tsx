"use client"

import * as React from "react"
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleHelpIcon, CircleSlashIcon, PencilIcon, ScanTextIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type ExtractionBox = { x: number; y: number; width: number; height: number }

/** One page as the text reader returned it. Every number is in the page's own units. */
type ExtractionPage = {
  width: number
  height: number
  /** A scan or photo of the page. */
  image?: string
  /** The words with their baselines, drawn when there is no image. */
  text?: { x: number; y: number; text: string; size?: number; anchor?: "start" | "middle" | "end"; strong?: boolean }[]
}

type ExtractionField = {
  id: string
  label: string
  value?: string
  /** "reading" while the model still works on it. "invalid" has a value that cannot be right. */
  status: "reading" | "clear" | "unsure" | "missing" | "invalid"
  /** Why it is in doubt, in one sentence. */
  reason?: string
  /** Other ways the model could read it. */
  alternatives?: string[]
  /** Where it was read. A missing field may point at the place that is empty. */
  source?: { page: number; box: ExtractionBox; text?: string }
  inputMode?: "text" | "decimal" | "numeric" | "email"
}

/** Mirrors a document extraction tool output. */
type ExtractionData = {
  title: string
  /** The file it came from. */
  source: string
  pages: ExtractionPage[]
  fields: ExtractionField[]
}

type ExtractionResult = {
  values: Record<string, string>
  /** What the person changed, ready to keep as test cases for the model. */
  corrections: { id: string; from?: string; to: string }[]
}

type ExtractionReviewProps = Omit<React.ComponentProps<typeof AnswerCard>, "children" | "onSubmit"> &
  AnswerCardStateProps & {
    data?: ExtractionData
    /** Where the accepted fields stand. Set it from your request. */
    status?: "review" | "saving" | "saved" | "failed"
    /** The field that starts open. Defaults to the first one in doubt. */
    defaultFieldId?: string
    /** Returns what is wrong with a value the person typed, such as "Use a date like 14 Mar 2027". */
    validate?: (field: ExtractionField, value: string) => string | undefined
    onAccept?: (result: ExtractionResult) => void
    acceptLabel?: string
    actions?: React.ReactNode
  }

type Doubt = "unsure" | "missing" | "invalid"
type Decisions = Record<string, string>

const DOUBT: Record<Doubt, { icon: LucideIcon; label: string; tone: string }> = {
  unsure: { icon: CircleHelpIcon, label: "Not sure", tone: "text-warn" },
  missing: { icon: CircleSlashIcon, label: "Not found", tone: "text-ink-3" },
  invalid: { icon: TriangleAlertIcon, label: "Cannot be right", tone: "text-destructive" },
}

const isDoubt = (field: ExtractionField): field is ExtractionField & { status: Doubt } =>
  field.status === "unsure" || field.status === "missing" || field.status === "invalid"

// The camera, in screen pixels: the whole page, or close enough to read the box, never past the paper's edge.
function frame(page: ExtractionPage, view: { width: number; height: number }, box?: ExtractionBox) {
  const margin = 12
  const fit = Math.min((view.width - margin * 2) / page.width, (view.height - margin * 2) / page.height)
  const scale = box ? Math.max(fit, Math.min(1.5, (view.width * 0.82) / box.width)) : fit
  // The page buttons cover the bottom of the view, so a passage is centered in what is left.
  const clear = 36
  const place = (size: number, room: number, center: number, covered = 0) => {
    const paper = size * scale
    if (paper + margin * 2 <= room) return (room - paper) / 2
    return Math.min(margin, Math.max(room - covered - paper - margin, (room - covered) / 2 - center * scale))
  }
  return {
    scale,
    x: place(page.width, view.width, box ? box.x + box.width / 2 : page.width / 2),
    y: place(page.height, view.height, box ? box.y + box.height / 2 : page.height / 2, clear),
  }
}

type DocumentViewProps = {
  data: ExtractionData
  field?: ExtractionField
  decided: Decisions
  onPick: (id: string) => void
}

function DocumentView({ data, field, decided, onPick }: DocumentViewProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const [view, setView] = React.useState({ width: 296, height: 420, measured: false })
  // Holds until another field is picked, so the camera follows the reader again.
  const [manual, setManual] = React.useState<{ fieldId?: string; page: number }>()

  React.useLayoutEffect(() => {
    const measure = () => setView({ width: root.current!.clientWidth, height: root.current!.clientHeight, measured: true })
    const observer = new ResizeObserver(measure)
    observer.observe(root.current!)
    measure()
    return () => observer.disconnect()
  }, [])

  const roaming = manual && manual.fieldId === field?.id ? manual : undefined
  const index = Math.min(roaming?.page ?? field?.source?.page ?? 0, data.pages.length - 1)
  const page = data.pages[index]
  if (!page) return null
  const close = !roaming && field?.source?.page === index ? field.source.box : undefined
  const camera = frame(page, view, close)
  const look = (next?: number) => setManual(next === undefined ? undefined : { fieldId: field?.id, page: next })

  return (
    <div ref={root} role="group" aria-label={`${data.source}, page ${index + 1} of ${data.pages.length}`} className="relative h-52 min-w-0 overflow-hidden rounded-sm bg-track after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-ring-inset @xl/answer-card:h-[440px]">
      <svg aria-hidden className="absolute inset-0 size-full">
        <g
          key={index}
          className={cn(
            "transition-[transform,opacity] duration-[420ms] ease-out-soft starting:opacity-0 motion-reduce:transition-none",
            !view.measured && "transition-none"
          )}
          style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})` }}
        >
          <rect width={page.width} height={page.height} rx={4} className="fill-card stroke-border" vectorEffect="non-scaling-stroke" />
          {page.image && <image href={page.image} width={page.width} height={page.height} />}
          {page.text?.map((line, i) => (
            <text key={i} x={line.x} y={line.y} fontSize={line.size ?? 10} textAnchor={line.anchor} className={cn("fill-ink-76 tabular-nums", line.strong && "fill-foreground font-medium")}>
              {line.text}
            </text>
          ))}
          {data.fields.map((item) => {
            if (item.source?.page !== index) return null
            const { x, y, width, height } = item.source.box
            const on = item.id === field?.id
            const open = isDoubt(item) && decided[item.id] === undefined
            return (
              <rect
                key={item.id}
                x={x - 4}
                y={y - 2}
                width={width + 8}
                height={height + 4}
                rx={4}
                vectorEffect="non-scaling-stroke"
                strokeWidth={on ? 2 : 1.5}
                strokeDasharray={open && !on ? "4 3" : undefined}
                onClick={() => onPick(item.id)}
                className={cn(
                  "cursor-pointer transition-[fill,stroke] duration-[160ms] motion-reduce:transition-none",
                  on ? "fill-pick/15 stroke-pick" : open ? "fill-warn/10 stroke-warn hover:fill-warn/20" : "fill-foreground/4 stroke-transparent hover:fill-foreground/10"
                )}
              />
            )
          })}
        </g>
      </svg>
      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
        {data.pages.length > 1 ? (
          <div className="flex h-7 items-center rounded-full bg-card shadow-ring">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous page" disabled={index === 0} onClick={() => look(index - 1)}>
              <ChevronLeftIcon aria-hidden />
            </Button>
            <span className="text-caption font-medium tabular-nums">{index + 1} of {data.pages.length}</span>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Next page" disabled={index === data.pages.length - 1} onClick={() => look(index + 1)}>
              <ChevronRightIcon aria-hidden />
            </Button>
          </div>
        ) : <span />}
        {field?.source && (
          <Button type="button" variant="outline" size="sm" onClick={() => look(close ? index : undefined)}>
            {close ? "Whole page" : `Show ${field.label.toLowerCase()}`}
          </Button>
        )}
      </div>
    </div>
  )
}

type EditorProps = {
  id: string
  field: ExtractionField
  decided?: string
  disabled: boolean
  validate?: ExtractionReviewProps["validate"]
  onDecide: (value: string) => void
}

function FieldEditor({ id, field, decided, disabled, validate, onDecide }: EditorProps) {
  const [draft, setDraft] = React.useState(decided ?? field.value ?? "")
  const [problem, setProblem] = React.useState<string>()
  const input = React.useRef<HTMLInputElement>(null)
  const value = draft.trim()
  const same = value === (field.value ?? "")
  const look = isDoubt(field) ? DOUBT[field.status] : undefined
  const Icon = look?.icon
  const others = field.alternatives?.filter((other) => other !== value) ?? []

  const decide = (next: string) => {
    const wrong = !next
      ? undefined
      : (validate?.(field, next) ?? (field.status === "invalid" && next === field.value ? "This value cannot be right. Type the correct one, or leave it empty." : undefined))
    setProblem(wrong)
    if (wrong) input.current?.focus()
    else onDecide(next)
  }

  return (
    <form
      className="flex min-w-0 flex-col gap-2.5 rounded-sm bg-wash-faint p-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (value) decide(value)
        else input.current?.focus()
      }}
    >
      <label htmlFor={`${id}-input`} className="text-ui font-medium">{field.label}</label>
      {look && Icon && (
        <p id={`${id}-reason`} className="flex items-start gap-1.5 text-ui font-normal text-pretty">
          <Icon aria-hidden className={cn("mt-px size-3.5 shrink-0", look.tone)} />
          <span className="min-w-0">
            <span className="font-medium">{look.label}.</span> <span className="text-ink-2">{field.reason}</span>
          </span>
        </p>
      )}
      <Input
        ref={input}
        id={`${id}-input`}
        data-field-input
        value={draft}
        disabled={disabled}
        inputMode={field.inputMode}
        autoComplete="off"
        placeholder="Type what the document says"
        aria-invalid={problem ? true : undefined}
        aria-describedby={cn(problem && `${id}-problem`, look && `${id}-reason`, field.source?.text && `${id}-quote`) || undefined}
        onChange={(event) => {
          setDraft(event.target.value)
          setProblem(undefined)
        }}
        className="h-8 bg-card px-2.5 hover:bg-card focus-visible:bg-card md:text-ui pointer-coarse:h-11"
      />
      {problem && <p id={`${id}-problem`} role="alert" className="text-caption font-medium text-destructive-ink">{problem}</p>}
      {others.length > 0 && (
        <div role="group" aria-label="Other readings" className="flex flex-wrap items-center gap-1.5">
          <span aria-hidden className="text-caption font-medium text-muted-foreground">Or</span>
          {others.map((other) => (
            <Button key={other} type="button" variant="outline" size="xs" disabled={disabled} className="max-w-full tabular-nums" onClick={() => decide(other)}>
              <span className="truncate">{other}</span>
            </Button>
          ))}
        </div>
      )}
      {field.source?.text && (
        <p id={`${id}-quote`} className="text-caption font-medium wrap-anywhere text-muted-foreground">
          Page {field.source.page + 1} says “{field.source.text}”
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="submit" size="sm" variant={value ? "default" : "secondary"} disabled={disabled}>
          {!value ? "Add a value" : same && field.status !== "invalid" ? "Looks right" : "Use this value"}
        </Button>
        {(field.status === "missing" || field.status === "invalid") && (
          <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => decide("")}>
            Leave empty
          </Button>
        )}
      </div>
    </form>
  )
}

function FieldRow({ field, decided, disabled, onOpen }: { field: ExtractionField; decided?: string; disabled: boolean; onOpen: () => void }) {
  if (field.status === "reading") {
    return (
      <div className="grid min-h-9 grid-cols-[2fr_3fr] items-center gap-3 px-3">
        <span className="text-ui font-medium text-muted-foreground">{field.label}</span>
        <Skeleton className="h-3 w-3/4 rounded-full" />
        <span className="sr-only">Still reading</span>
      </div>
    )
  }
  const settled = decided !== undefined
  const changed = settled && decided !== (field.value ?? "")
  const doubt = isDoubt(field) && !settled ? DOUBT[field.status] : undefined
  const Icon = doubt?.icon ?? (changed ? PencilIcon : settled ? CheckIcon : undefined)
  const words = doubt?.label ?? (changed ? (field.value ? `Changed from ${field.value}` : "You added this") : settled ? (decided ? "You checked this" : "Left empty") : undefined)
  const value = decided ?? field.value
  return (
    <button
      type="button"
      data-field-row={field.id}
      aria-expanded={false}
      disabled={disabled}
      onClick={onOpen}
      className="grid min-h-9 w-full grid-cols-[2fr_3fr] items-baseline gap-x-3 rounded-sm px-3 py-2 text-start text-ui font-medium outline-none transition-[background-color] duration-[160ms] enabled:hover:bg-wash-faint focus-visible:shadow-focus pointer-coarse:min-h-11 motion-reduce:transition-none"
    >
      <span className="text-muted-foreground">{field.label}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        {value ? <span className="wrap-anywhere tabular-nums">{value}</span> : <span className="text-muted-foreground">Empty</span>}
        {words && Icon && (
          <span className="flex items-start gap-1 text-caption text-muted-foreground">
            <Icon aria-hidden className={cn("mt-0.5 size-3 shrink-0", doubt ? doubt.tone : "text-ok")} />
            <span className="min-w-0 wrap-anywhere">{words}</span>
          </span>
        )}
      </span>
    </button>
  )
}

function ReviewSkeleton() {
  return (
    <div className="grid gap-4 @xl/answer-card:grid-cols-2">
      <Skeleton className="h-52 rounded-sm @xl/answer-card:h-[440px]" />
      <div className="flex flex-col gap-1">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="mx-3 my-[11px] h-3.5 rounded-full" />
        ))}
      </div>
    </div>
  )
}

function ExtractionReview({
  data,
  status = "review",
  defaultFieldId,
  validate,
  onAccept,
  acceptLabel = "Use these details",
  actions,
  state = "ready",
  ...props
}: ExtractionReviewProps) {
  const id = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const accept = React.useRef<HTMLButtonElement>(null)
  const line = React.useRef<HTMLParagraphElement>(null)
  const [decided, setDecided] = React.useState<Decisions>({})
  const [picked, setPicked] = React.useState<string | null | undefined>(defaultFieldId)
  const focusNext = React.useRef(false)

  const fields = data?.fields ?? []
  const reading = fields.filter((field) => field.status === "reading").length
  const left = fields.filter((field) => isDoubt(field) && decided[field.id] === undefined)
  // Nothing opens by itself while fields still arrive, or the list would jump under the reader.
  const openId = picked === undefined && reading === 0 ? left[0]?.id : picked
  const locked = status === "saving" || status === "saved"
  const current = locked ? undefined : fields.find((field) => field.id === openId && field.status !== "reading")

  const focusOpen = () => {
    const field = list.current?.querySelector<HTMLInputElement>("[data-field-input]")
    if (!field) return void accept.current?.focus()
    // On a phone the keyboard would cover the document, so the row takes the focus instead of the field.
    if (matchMedia("(pointer: coarse)").matches) list.current?.querySelector<HTMLElement>("[data-open]")?.focus()
    else {
      field.focus()
      field.select()
    }
  }
  React.useLayoutEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    focusOpen()
  }, [openId])

  // Saving takes the pressed button away, and the focus with it.
  const before = React.useRef(status)
  React.useEffect(() => {
    if (before.current === status) return
    before.current = status
    if (status !== "saving" && document.activeElement === document.body) (accept.current ?? line.current)?.focus({ preventScroll: true })
  }, [status])

  const open = (next: string | null) => {
    if (next === openId) return focusOpen()
    focusNext.current = true
    setPicked(next)
  }
  const decide = (field: ExtractionField, value: string) => {
    setDecided((all) => ({ ...all, [field.id]: value }))
    const at = fields.indexOf(field)
    const rest = [...fields.slice(at + 1), ...fields.slice(0, at)].find((other) => left.includes(other))
    open(rest?.id ?? null)
  }
  const submit = () => {
    const values = Object.fromEntries(fields.map((field) => [field.id, decided[field.id] ?? field.value ?? ""]))
    onAccept?.({
      values,
      corrections: fields.flatMap((field) => {
        const to = decided[field.id]
        return to === undefined || to === (field.value ?? "") ? [] : [{ id: field.id, from: field.value, to }]
      }),
    })
  }

  const summary =
    status === "saved" ? `${fields.length} fields saved`
    : status === "saving" ? "Saving"
    : reading > 0 ? `Reading, ${fields.length - reading} of ${fields.length} fields found`
    : left.length > 0 ? `${left.length} of ${fields.length} fields ${left.length === 1 ? "needs" : "need"} a look`
    : `All ${fields.length} fields are ready`

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader icon={<ScanTextIcon />} title={data?.title ?? "Reading the document"} source={data?.source ?? "Document"} />
      <AnswerCardBody skeleton={<ReviewSkeleton />}>
        {data && (
          <div className="grid min-w-0 gap-3 @xl/answer-card:grid-cols-2 @xl/answer-card:gap-4">
            <DocumentView data={data} field={current} decided={decided} onPick={(next) => !locked && open(next)} />
            <div className="flex min-w-0 flex-col gap-2">
              <p ref={line} role="status" tabIndex={-1} className="flex items-center gap-1.5 px-3 text-ui font-medium tabular-nums outline-none">
                <StatusIcon aria-hidden status={status === "saving" || reading > 0 ? "running" : left.length > 0 ? "warning" : "done"} className="size-3.5" />
                {summary}
              </p>
              <ul
                ref={list}
                aria-label="Fields"
                className="flex min-w-0 flex-col"
                onKeyDown={(event) => {
                  if (event.key !== "Escape" || !current) return
                  event.stopPropagation()
                  setPicked(null)
                  requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-field-row="${CSS.escape(current.id)}"]`)?.focus())
                }}
              >
                {fields.map((field) => (
                  <li
                    key={field.id}
                    tabIndex={field.id === current?.id ? -1 : undefined}
                    data-open={field.id === current?.id || undefined}
                    className="rounded-sm outline-none data-open:my-1 data-open:animate-in data-open:fade-in-0 data-open:duration-[220ms] motion-reduce:animate-none"
                  >
                    {field.id === current?.id ? (
                      <FieldEditor id={`${id}-${field.id}`} field={field} decided={decided[field.id]} disabled={locked} validate={validate} onDecide={(value) => decide(field, value)} />
                    ) : (
                      <FieldRow field={field} decided={decided[field.id]} disabled={locked} onOpen={() => open(field.id)} />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {status === "failed" && <p role="alert" className="text-ui font-medium text-destructive-ink">The details were not saved. Nothing you changed is lost.</p>}
      </AnswerCardBody>
      <AnswerCardFooter>
        {status !== "saved" && (
          <AnswerCardAction
            ref={accept}
            variant={left.length > 0 ? "secondary" : "default"}
            loading={status === "saving"}
            disabled={reading > 0}
            onClick={() => (left.length > 0 ? open(left.find((field) => field.id !== current?.id)?.id ?? left[0].id) : submit())}
          >
            {left.length > 0 ? `Next, ${left.length} left to check` : status === "failed" ? "Try again" : acceptLabel}
          </AnswerCardAction>
        )}
        {actions}
      </AnswerCardFooter>
    </AnswerCard>
  )
}

export { ExtractionReview }
export type { ExtractionReviewProps, ExtractionData, ExtractionField, ExtractionPage, ExtractionBox, ExtractionResult }
