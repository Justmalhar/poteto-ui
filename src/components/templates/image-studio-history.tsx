"use client"

import * as React from "react"
import { SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { paint, type Session } from "@/components/templates/image-studio-data"

type ImageStudioHistoryProps = {
  sessions: Session[]
  activeId: string
  onSelect: (sessionId: string, runId?: string) => void
  onNewSession: () => void
  className?: string
}

function ImageStudioHistory({ sessions, activeId, onSelect, onNewSession, className }: ImageStudioHistoryProps) {
  return (
    <nav aria-label="Image history" className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex items-center justify-between gap-2 p-3 pb-2">
        <span className="px-1 text-label font-medium text-foreground">History</span>
        <Button variant="ghost" size="sm" onClick={onNewSession} className="text-ink-64 hover:text-foreground">
          <SquarePenIcon aria-hidden data-icon="inline-start" />
          New session
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-3">
        {sessions.map((session) => {
          const active = session.id === activeId
          return (
            <section key={session.id} aria-label={session.title} className="flex flex-col gap-0.5">
              <button
                type="button"
                aria-current={active || undefined}
                onClick={() => onSelect(session.id)}
                className="press focus-ring flex h-8 items-center justify-between gap-2 rounded-sm px-2 text-left transition-colors duration-[160ms] hover:bg-wash aria-current:bg-wash-on"
              >
                <span className="truncate text-ui font-medium text-foreground">{session.title}</span>
                <span className="shrink-0 text-caption text-muted-foreground">{session.when}</span>
              </button>
              {session.runs.length === 0 && <p className="px-2 py-1 text-caption text-muted-foreground">No images yet</p>}
              <ul className="flex flex-col">
                {session.runs.map((run) => {
                  const first = run.images[0]
                  return (
                    <li key={run.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(session.id, run.id)}
                        className="press focus-ring flex h-10 w-full items-center gap-2.5 rounded-sm px-2 text-left transition-colors duration-[160ms] hover:bg-wash"
                      >
                        {first ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={paint(run.prompt, first.seed, run.style, "1:1")} alt="" className="size-7 shrink-0 rounded-xs object-cover" />
                        ) : (
                          <span aria-hidden className="size-7 shrink-0 rounded-xs bg-track" />
                        )}
                        <span className="min-w-0 truncate text-ui text-ink-64">{run.prompt}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </nav>
  )
}

export { ImageStudioHistory }
export type { ImageStudioHistoryProps }
