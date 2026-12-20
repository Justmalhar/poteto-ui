"use client"

import * as React from "react"
import { ChevronDownIcon, GlobeIcon, MapPinIcon, NavigationIcon, PhoneIcon, Share2Icon, StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type PlaceAction = "route" | "call" | "web" | "share"

/** Mirrors a search_places tool output for one result. */
type PlaceData = {
  name: string
  category: string
  rating: number
  reviewCount: number
  priceLevel: 1 | 2 | 3 | 4
  address: string
  distance?: string
  phone?: string
  website?: string
  openNow: boolean
  /** Seven rows, starting with today. */
  hours: { day: string; hours: string }[]
  reviews: { author: string; rating: number; text: string; when: string }[]
}

type PlaceCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: PlaceData
    source?: string
    onAction?: (action: PlaceAction) => void
  }

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex", className)}>
      <span className="flex text-rule">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="size-3.5 fill-current" strokeWidth={0} />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden text-warn" style={{ width: `${(value / 5) * 100}%` }}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="size-3.5 shrink-0 fill-current" strokeWidth={0} />
        ))}
      </span>
    </span>
  )
}

// ponytail: a drawn street grid, not real tiles; pass a map element through children of your own card if you need one
function MapPlaceholder({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`Map showing ${label}`}
      className="relative h-32 overflow-hidden rounded-sm bg-wash bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-size-[24px_24px]"
    >
      <span className="absolute top-[58%] -right-4 -left-4 h-2.5 -rotate-6 bg-card" />
      <span className="absolute -top-4 -bottom-4 left-[30%] w-2 rotate-12 bg-card" />
      <span className="absolute -top-4 -bottom-4 left-[72%] w-1.5 -rotate-3 bg-card" />
      <span className="absolute top-3 left-[78%] size-10 rounded-md bg-[color-mix(in_srgb,var(--chart-5)_22%,var(--card))]" />
      <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-ring">
          <MapPinIcon aria-hidden className="size-4" />
        </span>
        <span className="h-1.5 w-0.5 bg-primary" />
      </span>
    </div>
  )
}

function PlaceSkeleton() {
  return (
    <>
      <Skeleton className="h-32 w-full rounded-sm" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="my-[1.5px] h-3.5 w-48 max-w-full rounded-full" />
        <Skeleton className="my-[1.5px] h-3.5 w-64 max-w-full rounded-full" />
        <Skeleton className="my-[1.5px] h-3.5 w-40 max-w-full rounded-full" />
      </div>
      <div className="grid gap-2 @md/answer-card:grid-cols-2">
        <Skeleton className="h-[99px] rounded-sm" />
        <Skeleton className="h-[99px] rounded-sm" />
      </div>
    </>
  )
}

function PlaceCard({ data, source, onAction, state = "ready", ...props }: PlaceCardProps) {
  const today = data?.hours[0]
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<MapPinIcon />}
        title={data?.name ?? "Place"}
        source={source ?? (data ? [data.category, data.distance].filter(Boolean).join(", ") : "Places")}
      />
      <AnswerCardBody skeleton={<PlaceSkeleton />}>
        {data && (
          <>
            <MapPlaceholder label={data.address} />
            <div className="flex flex-col gap-1.5 text-ui font-medium">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-foreground tabular-nums">{data.rating.toFixed(1)}</span>
                <Stars value={data.rating} />
                <span className="sr-only">{data.rating} out of 5 stars</span>
                <span className="text-muted-foreground tabular-nums">
                  {new Intl.NumberFormat("en-US").format(data.reviewCount)} reviews
                </span>
                <span aria-label={`Price level ${data.priceLevel} of 4`} className="tracking-wide">
                  <span className="text-foreground">{"$".repeat(data.priceLevel)}</span>
                  <span className="text-ink-52">{"$".repeat(4 - data.priceLevel)}</span>
                </span>
              </div>
              <p className="text-muted-foreground">{data.address}</p>
              <details className="group">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-xs outline-none focus-visible:shadow-focus [&::-webkit-details-marker]:hidden">
                  <span className={data.openNow ? "text-ok" : "text-destructive"}>{data.openNow ? "Open now" : "Closed"}</span>
                  {today && <span className="text-muted-foreground">{today.hours}</span>}
                  <ChevronDownIcon
                    aria-hidden
                    className="size-3.5 text-ink-3 transition-transform duration-[160ms] ease-out-soft group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <dl className="mt-2 grid max-w-72 grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-caption">
                  {data.hours.map((h, i) => (
                    <React.Fragment key={h.day}>
                      <dt className={i === 0 ? "text-foreground" : "text-muted-foreground"}>{h.day}</dt>
                      <dd className={cn("tabular-nums", i === 0 ? "text-foreground" : "text-muted-foreground")}>{h.hours}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              </details>
            </div>
            {data.reviews.length > 0 && (
              <div className="grid gap-2 @md/answer-card:grid-cols-2">
                {data.reviews.slice(0, 2).map((r) => (
                  <figure key={r.author} className="flex flex-col gap-2 rounded-sm bg-wash-faint p-3">
                    <blockquote className="line-clamp-3 text-ui font-normal text-foreground">{r.text}</blockquote>
                    <figcaption className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption font-medium text-muted-foreground">
                      <span className="text-foreground">{r.author}</span>
                      <Stars value={r.rating} className="[&_svg]:size-3" />
                      <span className="sr-only">{r.rating} stars</span>
                      <span className="ml-auto shrink-0">{r.when}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </>
        )}
      </AnswerCardBody>
      <AnswerCardFooter>
        <AnswerCardAction variant="default" onClick={() => onAction?.("route")}>
          <NavigationIcon data-icon="inline-start" aria-hidden />
          Route
        </AnswerCardAction>
        <AnswerCardAction disabled={data && !data.phone} onClick={() => onAction?.("call")}>
          <PhoneIcon data-icon="inline-start" aria-hidden />
          Call
        </AnswerCardAction>
        <AnswerCardAction disabled={data && !data.website} onClick={() => onAction?.("web")}>
          <GlobeIcon data-icon="inline-start" aria-hidden />
          Web
        </AnswerCardAction>
        <AnswerCardAction onClick={() => onAction?.("share")}>
          <Share2Icon data-icon="inline-start" aria-hidden />
          Share
        </AnswerCardAction>
      </AnswerCardFooter>
    </AnswerCard>
  )
}

export { PlaceCard }
export type { PlaceCardProps, PlaceData, PlaceAction }
