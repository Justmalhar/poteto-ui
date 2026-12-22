"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { WALL_STATUS, WallPreview, WallStatusIcon, type WallSession } from "@/components/dashboard/session-wall-tile"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

type WallSheetProps = {
  open: boolean
  session?: WallSession
  age: string
  /** Another session that waits for a person. */
  next?: WallSession
  container: React.RefObject<HTMLDivElement | null>
  /** Holds the tiles, so focus can go back to the one that was opened. */
  tiles: React.RefObject<HTMLDivElement | null>
  onOpenChange: (open: boolean) => void
  onNext: (id: string) => void
  onRespond?: (id: string, answer: "approve" | "decline") => void
  onOpenSession?: (id: string) => void
}

function WallSheet({ open, session, age, next, container, tiles, onOpenChange, onNext, onRespond, onOpenSession }: WallSheetProps) {
  const popup = React.useRef<HTMLDivElement>(null)
  const id = session?.id
  // The pressed button goes away with the answer, so the focus waits on the sheet.
  const keepFocus = () => popup.current?.focus({ preventScroll: true })
  return (
    <Sheet open={open && !!session} onOpenChange={onOpenChange}>
      <SheetContent
        ref={popup}
        container={container}
        // Not the first button: that one is an answer.
        initialFocus={popup}
        finalFocus={() => tiles.current?.querySelector<HTMLElement>(`[data-session="${CSS.escape(id ?? "")}"]`) ?? true}
      >
        {session && (
          <>
            <SheetHeader>
              <SheetTitle className="text-pretty">{session.task}</SheetTitle>
              <SheetDescription className="tabular-nums">
                {session.agent}, started {age} ago{session.cost === undefined ? "" : `, ${usd.format(session.cost)} so far`}
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-w-0 flex-col gap-3 px-6">
              <WallPreview session={session} rows={8} />
              <div aria-live="polite" className="flex flex-col gap-1">
                <p className="flex items-center gap-2 text-caption font-medium text-muted-foreground">
                  <WallStatusIcon status={session.status} />
                  {WALL_STATUS[session.status].label}
                </p>
                <p className="text-title font-medium text-pretty">{session.activity}</p>
              </div>
            </div>
            <SheetFooter>
              {session.status === "needs-you" && onRespond && (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => { keepFocus(); onRespond(session.id, "decline") }}>Decline</Button>
                  <Button onClick={() => { keepFocus(); onRespond(session.id, "approve") }}>Approve</Button>
                </div>
              )}
              {onOpenSession && (
                <Button variant="secondary" onClick={() => onOpenSession(session.id)}>
                  Open the full session
                </Button>
              )}
              {next && (
                <Button variant="ghost" className="min-w-0" onClick={() => { keepFocus(); onNext(next.id) }}>
                  <span className="truncate">Next: {next.task}</span>
                  <ArrowRightIcon aria-hidden data-icon="inline-end" />
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { WallSheet }
