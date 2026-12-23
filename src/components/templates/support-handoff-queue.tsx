"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import type { HandoffPerson } from "@/components/ai/human-handoff"
import { firstName, initialsOf, type SupportCase } from "@/components/templates/support-handoff-data"

function Face({ person, className }: { person: HandoffPerson; className?: string }) {
  return (
    <Avatar aria-hidden className={cn("size-9 shrink-0", className)}>
      {person.avatar && <AvatarImage src={person.avatar} alt="" />}
      <AvatarFallback>{initialsOf(person)}</AvatarFallback>
    </Avatar>
  )
}

const GROUPS: { title: string; holds: (item: SupportCase) => boolean }[] = [
  { title: "Waiting for a person", holds: ({ state }) => state === "waiting" || state === "joining" },
  { title: "Yours", holds: ({ state }) => state === "mine" },
  { title: "With a colleague", holds: ({ state }) => state === "taken" },
  { title: "With the assistant", holds: ({ state }) => state === "assistant" || state === "returned" },
  { title: "Solved", holds: ({ state }) => state === "solved" },
]

function lineOf(item: SupportCase) {
  if (item.state === "taken" && item.owner) return `${firstName(item.owner)} is answering`
  return item.subject
}

function Row({ item, selected, onSelect }: { item: SupportCase; selected: boolean; onSelect: () => void }) {
  return (
    <li>
      <button
        type="button"
        data-case={item.id}
        aria-current={selected || undefined}
        onClick={onSelect}
        className={cn(
          "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-sm px-2.5 py-2 text-start outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint focus-visible:shadow-focus motion-safe:active:scale-[0.98] motion-reduce:transition-none",
          selected && "@4xl/desk:bg-wash @4xl/desk:hover:bg-wash"
        )}
      >
        <Face person={item.customer} className={cn(selected && "@4xl/desk:bg-card")} />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-label font-medium">{item.customer.name}</span>
            {item.state === "waiting" && item.wait && (
              <span className={cn("inline-flex shrink-0 items-center gap-1 text-caption font-medium tabular-nums", item.late ? "text-foreground" : "text-muted-foreground")}>
                {item.late && <StatusIcon status="warning" aria-label="Past the target" className="size-3.5" />}
                {item.wait}
              </span>
            )}
          </span>
          <span className="block truncate text-caption font-medium text-muted-foreground">{lineOf(item)}</span>
        </span>
      </button>
    </li>
  )
}

type SupportQueueProps = {
  cases: SupportCase[]
  selected?: string
  target?: string
  loading?: boolean
  onSelect: (id: string) => void
}

function SupportQueue({ cases, selected, target, loading, onSelect }: SupportQueueProps) {
  const waiting = cases.filter(GROUPS[0].holds).length
  return (
    <>
      <header className="flex min-h-14 shrink-0 flex-col justify-center px-4 py-2">
        <h1 className="text-label font-medium">Support</h1>
        <p role="status" className="text-caption font-medium text-pretty text-muted-foreground tabular-nums">
          {loading ? "Loading the queue" : waiting === 0 ? "Nobody is waiting" : `${waiting} waiting${target ? `, target ${target}` : ""}`}
        </p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1.5 pt-1 pb-4">
        {loading ? (
          <div aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex min-h-14 items-center gap-3 px-2.5">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3 w-24 rounded-full" />
                  <Skeleton className="h-2.5 w-36 max-w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          GROUPS.map(({ title, holds }) => {
            const items = cases.filter(holds)
            return items.length === 0 ? null : (
              <section key={title} aria-label={title}>
                <h2 className="px-2.5 pb-1 text-caption font-medium text-muted-foreground">{title}</h2>
                <ul className="flex flex-col gap-0.5">
                  {items.map((item) => (
                    <Row key={item.id} item={item} selected={item.id === selected} onSelect={() => onSelect(item.id)} />
                  ))}
                </ul>
              </section>
            )
          })
        )}
      </div>
    </>
  )
}

export { Face, SupportQueue }
