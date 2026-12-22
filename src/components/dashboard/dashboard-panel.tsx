import * as React from "react"
import { RotateCcwIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

/** What the panel's body shows. The string forms use stock wording; the object forms say what happened and what to do. */
type DashboardPanelState =
  | "ready"
  | "loading"
  | "empty"
  | "failed"
  | { type: "empty"; title?: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode }
  | { type: "failed"; title?: React.ReactNode; reason?: React.ReactNode; onRetry?: () => void; retrying?: boolean }

type DashboardPanelProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** Controls on the title row, such as a range toggle or a menu. */
  action?: React.ReactNode
  /** Leave it out, or pass ready, to show the children. The other states keep the height the children take. */
  state?: DashboardPanelState
}

const BARS = ["h-[46%]", "h-[62%]", "h-[54%]", "h-[78%]", "h-[70%]", "h-[88%]", "h-[64%]", "h-[52%]", "h-[74%]", "h-[92%]", "h-[80%]", "h-[68%]"]

function PanelState({ state }: { state: Exclude<DashboardPanelState, "ready"> }) {
  const s = typeof state === "string" ? { type: state } : state
  if (s.type === "loading") {
    return (
      <div className="absolute inset-0 flex flex-col gap-4 overflow-hidden">
        <Skeleton className="h-8 w-32 max-w-1/2 shrink-0" />
        <div aria-hidden className="flex min-h-0 flex-1 items-end gap-2">
          {BARS.map((height, i) => (
            <Skeleton key={i} className={cn("flex-1 rounded-xs", height, i > 7 && "hidden @md/panel:block")} />
          ))}
        </div>
      </div>
    )
  }
  if (s.type === "empty") {
    const { title = "Nothing to show yet", description = "Data appears here after the first run.", action } = s as Extract<DashboardPanelState, { type: "empty" }>
    return (
      <Empty className="bg-transparent">
        <EmptyHeader>
          <EmptyTitle className="text-label">{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {action && <EmptyContent>{action}</EmptyContent>}
      </Empty>
    )
  }
  const { title = "This panel did not load", reason = "The rest of the page is not affected.", onRetry, retrying } = s as Extract<DashboardPanelState, { type: "failed" }>
  return (
    <Empty className="bg-transparent">
      <EmptyHeader role="alert">
        <TriangleAlertIcon aria-hidden className="mb-1 size-5 text-destructive" />
        <EmptyTitle className="text-label">{title}</EmptyTitle>
        <EmptyDescription>{reason}</EmptyDescription>
      </EmptyHeader>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          loading={retrying}
          onClick={(event) => {
            // The button goes away when the data arrives, so focus waits on the panel instead of falling to the page.
            event.currentTarget.closest<HTMLElement>("[data-slot=dashboard-panel]")?.focus({ preventScroll: true })
            onRetry()
          }}
        >
          <RotateCcwIcon aria-hidden data-icon="inline-start" />
          Retry
        </Button>
      )}
    </Empty>
  )
}

// The slab every dashboard block sits on. Slabs go on bg-stage; wash controls go inside them.
function DashboardPanel({ title, description, action, state, className, children, ...props }: DashboardPanelProps) {
  const id = React.useId()
  const kind = typeof state === "object" ? state.type : state
  const busy = kind === "loading"
  return (
    <section
      data-slot="dashboard-panel"
      data-state={kind}
      aria-labelledby={id}
      aria-busy={busy || undefined}
      tabIndex={kind ? -1 : undefined}
      className={cn("@container/panel flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 outline-none focus-visible:shadow-focus @md:p-5", className)}
      {...props}
    >
      <div className={cn("flex min-h-7 justify-between gap-3", description ? "items-start" : "items-center")}>
        <div className="min-w-0">
          <h2 id={id} className="truncate text-label font-medium">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-caption text-pretty text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
      </div>
      {kind && (
        <p role="status" className="sr-only">
          {busy ? "Loading" : ""}
        </p>
      )}
      {!state || state === "ready" ? (
        children
      ) : (
        // The children stay in place, hidden, so the panel is as tall as it will be with data, capped so the message stays on screen.
        <div className="relative grid min-h-24 min-w-0 flex-1 *:[grid-area:1/1]">
          <div inert className="invisible flex max-h-96 min-w-0 flex-col gap-3 overflow-hidden">
            {children}
          </div>
          <PanelState state={state} />
        </div>
      )}
    </section>
  )
}

export { DashboardPanel }
export type { DashboardPanelProps, DashboardPanelState }
