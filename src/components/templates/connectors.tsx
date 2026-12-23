"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { AddConnector } from "@/components/templates/connectors-add"
import { needsYou, type Connector } from "@/components/templates/connectors-data"
import { ConnectorDetail, type ConnectorActions } from "@/components/templates/connectors-detail"
import { ConnectorList } from "@/components/templates/connectors-list"

type ConnectorsProps = Omit<React.ComponentProps<"div">, "children"> &
  ConnectorActions & {
    connectors: Connector[]
    /** The app that is open. Leave it out to let the page keep track. */
    selected?: string
    /** Opens this app first. Without it, the first app that needs a person. */
    defaultSelected?: string
    onSelectedChange?: (id: string) => void
    /** With room for one column, start on the open app and not on the list. */
    defaultOpen?: boolean
    loading?: boolean
    /** Adds the form. The address has been checked and is a full URL. Return the id of the new app to open it. */
    onAdd?: (server: { name: string; url: string }) => string | void
  }

function Connectors({ connectors, selected: selectedProp, defaultSelected, onSelectedChange, defaultOpen = false, loading = false, onAdd, className, onConnect, onCancelConnect, onFix, onPermissionChange, onTest, onDisconnect, ...props }: ConnectorsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultSelected)
  const [open, setOpen] = React.useState(defaultOpen)
  const [adding, setAdding] = React.useState(false)
  const wanted = selectedProp ?? inner
  const current = connectors.find((connector) => connector.id === wanted) ?? connectors.find(needsYou) ?? connectors[0]

  // The button that was pressed can leave with its state, such as Cancel once the sign in is done.
  const seen = React.useRef({ id: current?.id, status: current?.status })
  React.useEffect(() => {
    if (seen.current.id === current?.id && seen.current.status !== current?.status && document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
    seen.current = { id: current?.id, status: current?.status }
  }, [current?.id, current?.status])

  const select = (id: string) => {
    setInner(id)
    setOpen(true)
    onSelectedChange?.(id)
    requestAnimationFrame(() => {
      scroller.current?.scrollTo({ top: 0 })
      // Side by side, focus stays in the list so the arrow of reading does not jump.
      if (!rootRef.current?.querySelector<HTMLElement>("[data-connector]")?.offsetParent) heading.current?.focus({ preventScroll: true })
    })
  }

  const back = () => {
    setOpen(false)
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(`[data-connector="${CSS.escape(current?.id ?? "")}"]`)?.focus())
  }

  return (
    <div ref={rootRef} data-slot="connectors" className={cn("@container/apps relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)} {...props}>
      <section aria-label="Apps" aria-busy={loading || undefined} className={cn("min-h-0 w-full shrink-0 flex-col @4xl/apps:flex @4xl/apps:w-[340px]", open ? "hidden" : "flex")}>
        <ConnectorList connectors={connectors} selected={current?.id} loading={loading} onSelect={select} onAdd={onAdd && (() => setAdding(true))} />
      </section>
      <section aria-label={current?.name ?? "App"} className={cn("min-h-0 min-w-0 flex-1 flex-col bg-stage @4xl/apps:flex", open ? "flex" : "hidden")}>
        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
          {current && !loading && (
            <ConnectorDetail
              connector={current}
              container={rootRef}
              headingRef={heading}
              onBack={back}
              onConnect={onConnect}
              onCancelConnect={onCancelConnect}
              onFix={onFix}
              onPermissionChange={onPermissionChange}
              onTest={onTest}
              onDisconnect={onDisconnect}
            />
          )}
        </div>
      </section>
      {onAdd && (
        <AddConnector
          open={adding}
          onOpenChange={setAdding}
          container={rootRef}
          onAdd={(server) => {
            setAdding(false)
            const id = onAdd(server)
            if (id) select(id)
          }}
        />
      )}
    </div>
  )
}

export { Connectors }
export type { ConnectorsProps }
