"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarPlusIcon, CalendarIcon, CheckIcon, ClockIcon, MapPinIcon, VideoIcon, XIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type EventAttendee = { name: string; email?: string; avatarUrl?: string }

/** Mirrors a calendar tool output. Times are local ISO strings without an offset, such as "2026-12-22T14:00". */
type CalendarEventData = {
  title: string
  start: string
  end: string
  calendar?: string
  location?: string
  conference?: string
  attendees: EventAttendee[]
}

type EventCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: CalendarEventData
    added?: boolean
    onAdd?: () => void
    actions?: React.ReactNode
  }

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")

function DateBlock({ date }: { date: Date }) {
  return (
    <div
      aria-hidden
      className="flex w-14 shrink-0 flex-col items-center self-start rounded-sm bg-wash py-1.5 text-center"
    >
      <span className="text-meta font-medium text-destructive uppercase">{format(date, "MMM")}</span>
      <span className="text-heading font-medium text-foreground tabular-nums">{format(date, "d")}</span>
      <span className="text-meta font-medium text-muted-foreground">{format(date, "EEE")}</span>
    </div>
  )
}

function AttendeeStack({ attendees, max = 4 }: { attendees: EventAttendee[]; max?: number }) {
  const shown = attendees.slice(0, max)
  const rest = attendees.length - shown.length
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <AvatarGroup>
        {shown.map((a) => (
          <Avatar key={a.email ?? a.name} title={a.name}>
            {a.avatarUrl && <AvatarImage src={a.avatarUrl} alt={a.name} />}
            <AvatarFallback>{initials(a.name)}</AvatarFallback>
          </Avatar>
        ))}
        {rest > 0 && <AvatarGroupCount>+{rest}</AvatarGroupCount>}
      </AvatarGroup>
      <span className="text-caption font-medium text-muted-foreground">
        {attendees.length === 1
          ? attendees[0].name
          : `${attendees[0]?.name} and ${attendees.length - 1} ${attendees.length === 2 ? "other" : "others"}`}
      </span>
    </div>
  )
}

function EventSkeleton() {
  return (
    <div className="flex gap-3">
      <Skeleton className="h-[66px] w-14 shrink-0 rounded-sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-col">
          <Skeleton className="my-[1.5px] h-3.5 w-56 max-w-full rounded-full" />
          <Skeleton className="my-[1.5px] h-3.5 w-32 max-w-full rounded-full @xs/answer-card:hidden" />
        </div>
        <Skeleton className="my-[1.5px] h-3.5 w-44 max-w-full rounded-full" />
        <div className="mt-1 flex flex-col gap-1">
          <Skeleton className="h-8 w-32 max-w-full rounded-full" />
          <Skeleton className="my-0.5 h-3 w-28 max-w-full rounded-full @xs/answer-card:hidden" />
        </div>
      </div>
    </div>
  )
}

function timeRange(start: Date, end: Date) {
  return `${format(start, "h:mm a")} to ${format(end, "h:mm a")}`
}

function EventCard({ data, added = false, onAdd, actions, state = "ready", ...props }: EventCardProps) {
  const start = data ? new Date(data.start) : null
  const end = data ? new Date(data.end) : null
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader icon={<CalendarIcon />} title={data?.title ?? "Event"} source={data?.calendar ?? "Calendar"} />
      <AnswerCardBody skeleton={<EventSkeleton />}>
        {data && start && end && (
          <div className="flex gap-3">
            <DateBlock date={start} />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="flex min-w-0 items-start gap-1.5 text-ui font-medium text-muted-foreground">
                <ClockIcon aria-hidden className="mt-[1.5px] size-3.5 shrink-0 text-ink-3" />
                <span>
                  <time dateTime={data.start} className="whitespace-nowrap">{format(start, "EEEE, MMM d")}</time>,{" "}
                  <span className="whitespace-nowrap tabular-nums">{timeRange(start, end)}</span>
                </span>
              </p>
              {(data.location || data.conference) && (
                <p className="flex min-w-0 items-center gap-1.5 text-ui font-medium text-muted-foreground">
                  {data.conference ? (
                    <VideoIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                  ) : (
                    <MapPinIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                  )}
                  <span className="truncate">{data.conference ?? data.location}</span>
                </p>
              )}
              {data.attendees.length > 0 && <div className="mt-1"><AttendeeStack attendees={data.attendees} /></div>}
            </div>
          </div>
        )}
      </AnswerCardBody>
      <AnswerCardFooter>
        <AnswerCardAction variant={added ? "secondary" : "default"} disabled={added} onClick={onAdd}>
          {added ? <CheckIcon data-icon="inline-start" aria-hidden /> : <CalendarPlusIcon data-icon="inline-start" aria-hidden />}
          {added ? "Added to calendar" : "Add to calendar"}
        </AnswerCardAction>
        {actions}
      </AnswerCardFooter>
    </AnswerCard>
  )
}

/** The editable draft a create_event tool proposes before it writes anything. */
type EventDraft = { title: string; date: string; startTime: string; endTime: string; attendees: EventAttendee[] }

type EventCreateCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children" | "onSubmit"> &
  AnswerCardStateProps & {
    draft: EventDraft
    calendar?: string
    onCreate?: (event: CalendarEventData) => void
    onCancel?: () => void
  }

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-caption font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function EventCreateCard({ draft, calendar = "Calendar", onCreate, onCancel, ...props }: EventCreateCardProps) {
  const [form, setForm] = React.useState(draft)
  const set = (patch: Partial<EventDraft>) => setForm((f) => ({ ...f, ...patch }))
  const invalid = !form.title.trim() || !form.date || form.endTime <= form.startTime
  const id = React.useId()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (invalid) return
    onCreate?.({
      title: form.title.trim(),
      start: `${form.date}T${form.startTime}`,
      end: `${form.date}T${form.endTime}`,
      calendar,
      attendees: form.attendees,
    })
  }

  return (
    <AnswerCard {...props}>
      <AnswerCardHeader icon={<CalendarPlusIcon />} title="New event" source={`${calendar}, not saved yet`} />
      <AnswerCardBody>
        <form id={id} onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Title">
            <Input value={form.title} onChange={(e) => set({ title: e.target.value })} required />
          </Field>
          <div className="grid grid-cols-1 gap-3 @[17rem]/answer-card:grid-cols-2 @md/answer-card:grid-cols-[1.4fr_1fr_1fr]">
            <div className="col-span-full @md/answer-card:col-span-1">
              <Field label="Date">
                <Input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} required />
              </Field>
            </div>
            <Field label="Starts">
              <Input type="time" value={form.startTime} onChange={(e) => set({ startTime: e.target.value })} required />
            </Field>
            <Field label="Ends">
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) => set({ endTime: e.target.value })}
                aria-invalid={form.endTime <= form.startTime || undefined}
                required
              />
            </Field>
          </div>
          {form.attendees.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-caption font-medium text-muted-foreground">Guests</span>
              <ul className="flex flex-wrap gap-1.5">
                {form.attendees.map((a) => (
                  <li key={a.email ?? a.name} className="flex h-7 items-center gap-1.5 rounded-full bg-wash pr-1 pl-1">
                    <Avatar size="xs">
                      {a.avatarUrl && <AvatarImage src={a.avatarUrl} alt="" />}
                      <AvatarFallback>{initials(a.name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-ui font-medium text-foreground">{a.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${a.name}`}
                      onClick={() => set({ attendees: form.attendees.filter((x) => x !== a) })}
                      className="relative flex size-5 items-center justify-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] ease-out-soft after:absolute after:-inset-x-1 after:-inset-y-3 hover:bg-wash-firm hover:text-foreground focus-visible:shadow-focus active:scale-[0.96] motion-reduce:transition-none"
                    >
                      <XIcon aria-hidden className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </AnswerCardBody>
      <AnswerCardFooter>
        <AnswerCardAction variant="default" type="submit" form={id} disabled={invalid}>
          <CalendarPlusIcon data-icon="inline-start" aria-hidden />
          Create event
        </AnswerCardAction>
        <AnswerCardAction onClick={onCancel}>Cancel</AnswerCardAction>
      </AnswerCardFooter>
    </AnswerCard>
  )
}

export { EventCard, EventCreateCard }
export type { EventCardProps, EventCreateCardProps, CalendarEventData, EventDraft, EventAttendee }
