"use client"

import * as React from "react"
import { CheckIcon, ClockIcon, PlaneIcon, TicketIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

/** One direction of a trip. Times are display strings, such as "7:05 AM". */
type FlightLeg = {
  /** Shown above the leg on a round trip, such as "Outbound, Fri Jan 9". */
  label?: string
  from: string
  to: string
  depart: string
  arrive: string
  /** Days the arrival lands after departure, such as 1 for an overnight flight. */
  dayOffset?: number
  duration: string
  stops: { airport: string; layover: string }[]
  flightNumber?: string
}

type FlightFare = { id: string; label: string; price: number; note?: string }

/** Mirrors a search_flights tool output for one itinerary. */
type FlightOption = {
  id: string
  airline: string
  /** Two letter code drawn as the airline's text badge. */
  airlineCode: string
  legs: FlightLeg[]
  fares: FlightFare[]
  currency?: string
  /** A short tag such as "Best" or "Cheapest". */
  tag?: string
}

type BookingPhase = "idle" | "confirm" | "booked"

type FlightCardBaseProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    source?: string
    onHold?: (option: FlightOption, fare: FlightFare) => void
    onBook?: (option: FlightOption, fare: FlightFare) => void
  }

type FlightCardProps = FlightCardBaseProps & {
  data?: FlightOption
  defaultFare?: string
  onFareChange?: (fareId: string) => void
}

type FlightOptionsCardProps = FlightCardBaseProps & {
  data?: FlightOption[]
  title?: string
  defaultSelected?: string
}

const money = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value)

const stopsCount = (leg: FlightLeg) =>
  leg.stops.length === 0 ? "Nonstop" : `${leg.stops.length} ${leg.stops.length === 1 ? "stop" : "stops"}`
const stopsAirports = (leg: FlightLeg) => leg.stops.map((s) => `, ${s.airport}`).join("")

function AirlineBadge({ code, name, className }: { code: string; name: string; className?: string }) {
  return (
    <span
      title={name}
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-sm bg-wash text-caption font-medium tracking-wide text-foreground shadow-ring-inset",
        className
      )}
    >
      <span aria-hidden>{code}</span>
      <span className="sr-only">{name}</span>
    </span>
  )
}

function DurationLine({ leg }: { leg: FlightLeg }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-caption font-medium text-muted-foreground">
      <span className="tabular-nums">{leg.duration}</span>
      <span aria-hidden className="relative flex h-2 w-full items-center">
        <span className="h-px w-full bg-rule" />
        <span className="absolute inset-0 flex items-center justify-evenly">
          {leg.stops.map((s) => (
            <span key={s.airport} className="size-2 rounded-full bg-card shadow-[inset_0_0_0_2px_var(--color-ink-64)]" />
          ))}
        </span>
        <PlaneIcon className="absolute -right-0.5 size-3 rotate-45 fill-current text-ink-3" strokeWidth={0} />
      </span>
      <span className={cn("max-w-full truncate", leg.stops.length === 0 && "text-ok")}>
        {stopsCount(leg)}
        {/* The layover line below names the airports again, so a narrow card can drop them here. */}
        <span className="hidden @[17rem]/answer-card:inline">{stopsAirports(leg)}</span>
      </span>
    </div>
  )
}

function LegRow({ leg }: { leg: FlightLeg }) {
  const layovers = leg.stops.map((s) => `${s.layover} in ${s.airport}`).join(", ")
  return (
    <div className="flex flex-col gap-1.5">
      {leg.label && <span className="text-caption font-medium text-muted-foreground">{leg.label}</span>}
      <div className="flex items-center gap-2 @[17rem]/answer-card:gap-3 @md/answer-card:gap-4">
        <div className="flex shrink-0 flex-col">
          <span className="text-title font-medium text-foreground tabular-nums @md/answer-card:text-heading">{leg.depart}</span>
          <span className="text-caption font-medium text-muted-foreground">{leg.from}</span>
        </div>
        <DurationLine leg={leg} />
        <div className="flex shrink-0 flex-col items-end">
          <span className="flex items-start text-title font-medium text-foreground tabular-nums @md/answer-card:text-heading">
            {leg.arrive}
            {leg.dayOffset ? (
              <sup className="ml-0.5 text-meta font-medium text-ember">
                +{leg.dayOffset}
                <span className="sr-only"> day</span>
              </sup>
            ) : null}
          </span>
          <span className="text-caption font-medium text-muted-foreground">{leg.to}</span>
        </div>
      </div>
      {(leg.flightNumber || layovers) && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption font-medium text-muted-foreground">
          {leg.flightNumber && <span className="font-mono">{leg.flightNumber}</span>}
          {layovers && (
            <span className="inline-flex items-center gap-1">
              <ClockIcon aria-hidden className="size-3 text-ink-3" />
              {layovers}
            </span>
          )}
        </p>
      )}
    </div>
  )
}

function BookingActions({
  phase,
  held,
  price,
  disabled,
  onHold,
  onBook,
  onConfirm,
  onCancel,
}: {
  phase: BookingPhase
  held: boolean
  price: string
  disabled?: boolean
  onHold: () => void
  onBook: () => void
  onConfirm: () => void
  onCancel: () => void
}) {
  if (phase === "booked") {
    return (
      <AnswerCardFooter aria-live="polite">
        <AnswerCardAction variant="secondary" disabled className="disabled:opacity-100">
          <CheckIcon data-icon="inline-start" aria-hidden className="text-ok" />
          Booked for {price}
        </AnswerCardAction>
        <AnswerCardAction>
          <TicketIcon data-icon="inline-start" aria-hidden />
          View ticket
        </AnswerCardAction>
      </AnswerCardFooter>
    )
  }
  if (phase === "confirm") {
    return (
      <AnswerCardFooter aria-live="polite">
        <AnswerCardAction variant="default" onClick={onConfirm} autoFocus>
          Confirm {price}
        </AnswerCardAction>
        <AnswerCardAction onClick={onCancel}>Cancel</AnswerCardAction>
        <span className="text-caption font-medium text-muted-foreground">Charged to Visa ending 4242</span>
      </AnswerCardFooter>
    )
  }
  return (
    <AnswerCardFooter aria-live="polite">
      <AnswerCardAction variant="default" disabled={disabled} onClick={onBook}>
        Book
      </AnswerCardAction>
      <AnswerCardAction disabled={disabled} aria-pressed={held} onClick={onHold}>
        {held ? <CheckIcon data-icon="inline-start" aria-hidden /> : <ClockIcon data-icon="inline-start" aria-hidden />}
        {held ? "Held for 24 hours" : "Hold"}
      </AnswerCardAction>
    </AnswerCardFooter>
  )
}

function useBooking() {
  const [phase, setPhase] = React.useState<BookingPhase>("idle")
  const [held, setHeld] = React.useState(false)
  return { phase, setPhase, held, setHeld }
}

function FlightSkeleton({ legs = 1 }: { legs?: number }) {
  return (
    <>
      {Array.from({ length: legs }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          {legs > 1 && <Skeleton className="my-0.5 h-3 w-28 rounded-full" />}
          <div className="flex h-12 items-center gap-4">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-3 w-8 rounded-full" />
            </div>
            <Skeleton className="h-2 flex-1 rounded-full" />
            <div className="flex flex-col items-end gap-1">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-3 w-8 rounded-full" />
            </div>
          </div>
          <Skeleton className="my-0.5 h-3 w-14 rounded-full" />
        </div>
      ))}
      <div className="flex flex-col gap-3 border-t border-border pt-4 @md/answer-card:flex-row @md/answer-card:items-end @md/answer-card:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Skeleton className="my-0.5 h-3 w-16 rounded-full" />
          <Skeleton className="h-8 w-44 max-w-full rounded-full" />
          <Skeleton className="my-0.5 h-3 w-40 max-w-full rounded-full" />
        </div>
        <div className="flex shrink-0 flex-col @md/answer-card:items-end">
          <Skeleton className="h-8 w-20 rounded-xs" />
          <Skeleton className="my-0.5 h-3 w-28 rounded-full" />
        </div>
      </div>
    </>
  )
}

function FlightCard({
  data,
  defaultFare,
  onFareChange,
  onHold,
  onBook,
  source,
  state = "ready",
  ...props
}: FlightCardProps) {
  const [fareId, setFareId] = React.useState(defaultFare ?? data?.fares[0]?.id)
  const { phase, setPhase, held, setHeld } = useBooking()
  const fare = data?.fares.find((f) => f.id === fareId) ?? data?.fares[0]
  const currency = data?.currency ?? "USD"
  const roundTrip = (data?.legs.length ?? 0) > 1
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<PlaneIcon />}
        title={data ? `${data.legs[0].from} to ${data.legs[0].to}` : "Flight"}
        source={source ?? (data ? `${data.airline}, ${roundTrip ? "round trip" : "one way"}` : "Flights")}
        action={data && <AirlineBadge code={data.airlineCode} name={data.airline} />}
      />
      <AnswerCardBody skeleton={<FlightSkeleton legs={data?.legs.length} />}>
        {data && fare && (
          <>
            <div className="flex flex-col gap-4">
              {data.legs.map((leg, i) => (
                <React.Fragment key={`${leg.from}-${leg.to}`}>
                  {i > 0 && <span aria-hidden className="h-px bg-border" />}
                  <LegRow leg={leg} />
                </React.Fragment>
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t border-border pt-4 @md/answer-card:flex-row @md/answer-card:items-end @md/answer-card:justify-between">
              <div className="flex min-w-0 flex-col gap-1.5">
                <span id={`${data.id}-fare`} className="text-caption font-medium text-muted-foreground">
                  Fare class
                </span>
                <ToggleGroup
                  aria-labelledby={`${data.id}-fare`}
                  value={[fare.id]}
                  disabled={phase !== "idle"}
                  onValueChange={(v: string[]) => {
                    if (!v[0]) return
                    setFareId(v[0])
                    onFareChange?.(v[0])
                  }}
                  className="max-w-full"
                >
                  {data.fares.map((f) => (
                    <ToggleGroupItem key={f.id} value={f.id} size="sm" className="min-w-0">
                      {f.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                {fare.note && <span className="text-caption font-medium text-muted-foreground">{fare.note}</span>}
              </div>
              <div className="flex shrink-0 flex-col @md/answer-card:items-end">
                <NumberTicker
                  value={fare.price}
                  format={{ style: "currency", currency, maximumFractionDigits: 0 }}
                  className="self-start text-figure font-medium text-foreground @md/answer-card:self-end"
                />
                <span className="text-caption font-medium text-muted-foreground">
                  {roundTrip ? "Round trip per person" : "One way per person"}
                </span>
              </div>
            </div>
          </>
        )}
      </AnswerCardBody>
      <BookingActions
        phase={phase}
        held={held}
        price={fare ? money(fare.price, currency) : ""}
        disabled={!data}
        onHold={() => {
          setHeld((h) => !h)
          if (data && fare && !held) onHold?.(data, fare)
        }}
        onBook={() => setPhase("confirm")}
        onCancel={() => setPhase("idle")}
        onConfirm={() => {
          setPhase("booked")
          if (data && fare) onBook?.(data, fare)
        }}
      />
    </AnswerCard>
  )
}

function OptionsSkeleton() {
  return (
    <div className="-mx-2 flex flex-col gap-1">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-[55px] w-full rounded-sm" />
      ))}
    </div>
  )
}

function FlightOptionsCard({
  data,
  title,
  defaultSelected,
  onHold,
  onBook,
  source,
  state = "ready",
  ...props
}: FlightOptionsCardProps) {
  const name = React.useId()
  const options = data ?? []
  const [selectedId, setSelectedId] = React.useState(defaultSelected ?? options.find((o) => o.tag)?.id ?? options[0]?.id)
  const { phase, setPhase, held, setHeld } = useBooking()
  const selected = options.find((o) => o.id === selectedId) ?? options[0]
  const fare = selected?.fares[0]
  const first = options[0]?.legs[0]
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<PlaneIcon />}
        title={title ?? (first ? `${first.from} to ${first.to}` : "Flights")}
        source={source ?? (data ? `${options.length} options, fares per person` : "Flights")}
      />
      <AnswerCardBody skeleton={<OptionsSkeleton />}>
        {selected && (
          <div role="radiogroup" aria-label="Flight options" className="-mx-2 flex flex-col gap-1">
            {options.map((o) => {
              const leg = o.legs[0]
              const checked = o.id === selected.id
              return (
                <label
                  key={o.id}
                  className={cn(
                    "relative flex min-w-0 cursor-pointer items-center gap-2 rounded-sm px-2 py-2.5 @[17rem]/answer-card:gap-3 transition-[background-color,scale] duration-[160ms] ease-out-soft has-focus-visible:shadow-focus active:scale-[0.99] motion-reduce:transition-none",
                    checked ? "bg-wash" : "hover:bg-wash-faint",
                    phase !== "idle" && "pointer-events-none"
                  )}
                >
                  <input
                    type="radio"
                    name={name}
                    value={o.id}
                    checked={checked}
                    disabled={phase !== "idle"}
                    onChange={() => setSelectedId(o.id)}
                    className="sr-only"
                  />
                  <AirlineBadge code={o.airlineCode} name={o.airline} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-ui font-medium text-foreground tabular-nums">
                      <span>
                        <span className="whitespace-nowrap">{leg.depart} to</span>{" "}
                        <span className="whitespace-nowrap">
                          {leg.arrive}
                          {leg.dayOffset ? (
                            <sup className="ml-0.5 text-meta text-ember">
                              +{leg.dayOffset}
                              <span className="sr-only"> day</span>
                            </sup>
                          ) : null}
                        </span>
                      </span>
                      {o.tag && (
                        <Badge variant="ok" className="h-[18px] px-1.5">
                          {o.tag}
                        </Badge>
                      )}
                    </span>
                    <span className="text-caption font-medium text-muted-foreground @[17rem]/answer-card:truncate">
                      {/* The badge already carries the airline, so its name goes last and truncates first. */}
                      {leg.duration}, <span className={leg.stops.length === 0 ? "text-ok" : undefined}>{stopsCount(leg)}</span>
                      {stopsAirports(leg)}, {o.airline}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <span className="text-label font-medium text-foreground tabular-nums">{money(o.fares[0].price, o.currency)}</span>
                    <span className="text-caption font-medium text-muted-foreground">{o.fares[0].label}</span>
                  </div>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-[160ms] motion-reduce:transition-none",
                      checked ? "bg-primary text-primary-foreground" : "shadow-[inset_0_0_0_1.5px_var(--color-rule)]"
                    )}
                  >
                    {checked && <CheckIcon className="size-2.5" strokeWidth={3} />}
                  </span>
                </label>
              )
            })}
          </div>
        )}
      </AnswerCardBody>
      <BookingActions
        phase={phase}
        held={held}
        price={fare && selected ? money(fare.price, selected.currency) : ""}
        disabled={!selected}
        onHold={() => {
          setHeld((h) => !h)
          if (selected && fare && !held) onHold?.(selected, fare)
        }}
        onBook={() => setPhase("confirm")}
        onCancel={() => setPhase("idle")}
        onConfirm={() => {
          setPhase("booked")
          if (selected && fare) onBook?.(selected, fare)
        }}
      />
    </AnswerCard>
  )
}

export { FlightCard, FlightOptionsCard }
export type { FlightCardProps, FlightOptionsCardProps, FlightOption, FlightLeg, FlightFare }
