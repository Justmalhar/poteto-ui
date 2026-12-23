"use client"

import * as React from "react"
import { ChevronRightIcon, PlugIcon, PlusIcon, SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { STATUS, accessOf, isConnected, needsYou, type Connector } from "@/components/templates/connectors-data"

function ConnectorIcon({ connector, className }: { connector: Pick<Connector, "icon" | "name">; className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-sm bg-wash text-ui font-medium text-ink-2 [&_svg]:size-4", className)}>
      {connector.icon ?? connector.name.charAt(0).toUpperCase()}
    </span>
  )
}

function Row({ connector, selected, onSelect }: { connector: Connector; selected: boolean; onSelect: () => void }) {
  const { label, icon } = STATUS[connector.status]
  const line = connector.status === "connected" ? accessOf(connector) : connector.status === "available" ? connector.about : label
  return (
    <li>
      <button
        type="button"
        data-connector={connector.id}
        aria-current={selected || undefined}
        onClick={onSelect}
        className={cn(
          "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-sm px-2.5 py-2 text-start outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint focus-visible:shadow-focus motion-safe:active:scale-[0.98] motion-reduce:transition-none",
          selected && "@4xl/apps:bg-wash @4xl/apps:hover:bg-wash"
        )}
      >
        <ConnectorIcon connector={connector} className={cn(selected && "@4xl/apps:bg-card")} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-label font-medium">{connector.name}</span>
          <span className="block truncate text-caption font-medium text-muted-foreground">{line}</span>
        </span>
        {icon ? (
          <StatusIcon status={icon} aria-hidden={line === label || undefined} aria-label={label} className="size-4 shrink-0" />
        ) : (
          <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
        )}
      </button>
    </li>
  )
}

type ConnectorListProps = {
  connectors: Connector[]
  selected?: string
  loading?: boolean
  onSelect: (id: string) => void
  onAdd?: () => void
}

function ConnectorList({ connectors, selected, loading, onSelect, onAdd }: ConnectorListProps) {
  const [query, setQuery] = React.useState("")
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = connectors.filter((connector) => words.every((word) => `${connector.name} ${connector.about}`.toLowerCase().includes(word)))
  const groups = [
    { title: "Needs you", items: found.filter(needsYou) },
    { title: "Connected", items: found.filter((connector) => isConnected(connector) && !needsYou(connector)) },
    { title: "Add an app", items: found.filter((connector) => !isConnected(connector)) },
  ].filter((group) => group.items.length > 0)
  const on = connectors.filter(({ status }) => status === "connected" || status === "partial").length

  return (
    <>
      <header className="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3">
        <div>
          <div className="flex min-h-7 items-center justify-between gap-3">
            <h1 className="text-title font-medium">Apps</h1>
            {onAdd && (
              <Button variant="secondary" size="sm" onClick={onAdd}>
                <PlusIcon aria-hidden data-icon="inline-start" />
                Add by address
              </Button>
            )}
          </div>
          <p className="mt-1 text-ui font-normal text-pretty text-muted-foreground">
            {loading ? "Loading your apps" : on === 0 ? "Connect one so the assistant can work with your own data." : `The assistant can use ${on === 1 ? "one app" : `${on} apps`}.`}
          </p>
        </div>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Search apps" placeholder="Search apps" value={query} disabled={loading} onChange={(event) => setQuery(event.target.value)} />
        </InputGroup>
        <p role="status" className="sr-only">
          {words.length > 0 && `${found.length} found`}
        </p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1.5 pb-4">
        {loading ? (
          <div aria-hidden className="flex flex-col">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex min-h-14 items-center gap-3 px-2.5">
                <Skeleton className="size-9" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3 w-28 rounded-full" />
                  <Skeleton className="h-2.5 w-40 max-w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : groups.length > 0 ? (
          groups.map((group) => (
            <section key={group.title} aria-label={group.title}>
              <h2 className="px-2.5 pb-1 text-caption font-medium text-muted-foreground">{group.title}</h2>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((connector) => (
                  <Row key={connector.id} connector={connector} selected={connector.id === selected} onSelect={() => onSelect(connector.id)} />
                ))}
              </ul>
            </section>
          ))
        ) : (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <PlugIcon aria-hidden className="size-5 text-ink-3" />
            <p className="text-ui font-normal text-pretty text-muted-foreground">{words.length ? `No app matches "${query.trim()}".` : "No apps here yet."}</p>
            {words.length > 0 ? (
              <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : (
              onAdd && (
                <Button size="sm" onClick={onAdd}>
                  Add by address
                </Button>
              )
            )}
          </div>
        )}
      </div>
    </>
  )
}

export { ConnectorIcon, ConnectorList }
