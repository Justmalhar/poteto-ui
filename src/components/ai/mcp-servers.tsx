"use client"

import * as React from "react"
import { ChevronRightIcon, PlusIcon, SearchIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ConfirmButton } from "@/components/ui/confirm-button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type McpPermission = "allow" | "ask" | "off"
type McpServerStatus = "connecting" | "sign-in" | "expired" | "connected" | "failed"

type McpTool = {
  name: string
  description?: string
  permission: McpPermission
  /** The server says this tool can change or delete something. */
  writes?: boolean
  /** The description the person approved. When it differs from `description`, the tool is paused until they review it. */
  approvedDescription?: string
}

type McpServer = {
  id: string
  name: string
  url: string
  icon?: React.ReactNode
  status: McpServerStatus
  /** Why it failed, in words a person can act on. */
  error?: string
  tools: McpTool[]
}

const PERMISSIONS: { value: McpPermission; label: string }[] = [
  { value: "allow", label: "Allow" },
  { value: "ask", label: "Ask" },
  { value: "off", label: "Off" },
]

const STATUS: Record<McpServerStatus, { label: string; icon: Status; action?: string }> = {
  connecting: { label: "Connecting", icon: "running" },
  "sign-in": { label: "Not signed in", icon: "waiting", action: "Sign in" },
  expired: { label: "Sign in expired", icon: "warning", action: "Sign in again" },
  connected: { label: "Connected", icon: "done" },
  failed: { label: "Failed", icon: "failed", action: "Try again" },
}

// Short lists are quicker to read than to search.
const SEARCH_FROM = 9

const hasChanged = (tool: McpTool) => tool.approvedDescription !== undefined && tool.approvedDescription !== (tool.description ?? "")

/** Reads a server address. Plain http is accepted for this computer only. */
function parseServerUrl(value: string): URL | null {
  if (!URL.canParse(value.trim())) return null
  const url = new URL(value.trim())
  if (url.username || url.password) return null
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]"
  return url.protocol === "https:" || (url.protocol === "http:" && local) ? url : null
}

function hostOf(url: string) {
  return URL.canParse(url) ? new URL(url).host : url
}

// Native radios, because a server can bring 100 tools and each one has three of them.
function PermissionPicker({ label, value, onChange }: { label: string; value: McpPermission | null; onChange: (value: McpPermission) => void }) {
  const name = React.useId()
  return (
    <fieldset className="flex w-fit shrink-0 rounded-full bg-wash p-0.5">
      <legend className="sr-only">{label}</legend>
      {PERMISSIONS.map((option) => (
        <label
          key={option.value}
          className="relative flex h-6 min-w-11 cursor-pointer items-center justify-center rounded-full px-2.5 text-caption font-medium text-ink-64 transition-[background-color,color,box-shadow] duration-[160ms] ease-out-soft select-none hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-ring has-focus-visible:shadow-focus motion-reduce:transition-none dark:has-checked:bg-rule pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
        >
          <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}

function ToolRow({ tool, onPermission }: { tool: McpTool; onPermission: (permission: McpPermission) => void }) {
  return (
    <li className="flex min-w-0 flex-col gap-2 py-2.5 [contain-intrinsic-block-size:auto_56px] [content-visibility:auto] @md:flex-row @md:items-center @md:gap-4">
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-ui font-medium">{tool.name}</span>
          {tool.writes && <Badge variant="secondary" className="h-[18px] px-1.5">Makes changes</Badge>}
        </p>
        {tool.description && <p className="mt-0.5 line-clamp-2 text-caption font-normal text-muted-foreground">{tool.description}</p>}
      </div>
      <PermissionPicker label={`Permission for ${tool.name}`} value={tool.permission} onChange={onPermission} />
    </li>
  )
}

function ChangedTool({ tool, onReview }: { tool: McpTool; onReview?: (approve: boolean) => void }) {
  return (
    <li className="rounded-md bg-[color-mix(in_srgb,var(--pt-warn)_10%,var(--card))] p-3">
      <p className="flex items-start gap-2 text-ui font-medium">
        <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-warn" />
        <span className="min-w-0 wrap-break-word">
          <span className="font-mono">{tool.name}</span> changed after you approved it. It is paused.
        </span>
      </p>
      <dl className="mt-2.5 grid gap-2.5 text-ui font-normal @md:grid-cols-2 @md:gap-4 @md:pl-6">
        <div>
          <dt className="text-caption font-medium text-ink-3">You approved</dt>
          <dd className="mt-0.5 text-pretty wrap-break-word text-ink-3">{tool.approvedDescription}</dd>
        </div>
        <div>
          <dt className="text-caption font-medium text-ink-3">It now says</dt>
          <dd className="mt-0.5 text-pretty wrap-break-word">{tool.description || "Nothing"}</dd>
        </div>
      </dl>
      {onReview && (
        <div className="mt-3 flex flex-wrap gap-1.5 @md:pl-6">
          <Button variant="secondary" size="sm" className="bg-card hover:bg-wash" onClick={() => onReview(false)}>Turn it off</Button>
          <Button variant="secondary" size="sm" className="bg-card hover:bg-wash" onClick={() => onReview(true)}>Approve the change</Button>
        </div>
      )}
    </li>
  )
}

type ToolListProps = {
  server: McpServer
  onPermission: (tools: string[], permission: McpPermission) => void
  onReview?: (tool: string, approve: boolean) => void
  onRemove?: () => void
}

function ToolList({ server, onPermission, onReview, onRemove }: ToolListProps) {
  const [query, setQuery] = React.useState("")
  const changed = server.tools.filter(hasChanged)
  const settled = server.tools.filter((tool) => !hasChanged(tool))
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = settled.filter((tool) => words.every((word) => `${tool.name} ${tool.description ?? ""}`.toLowerCase().includes(word)))
  const shared = shown.length > 0 && shown.every((tool) => tool.permission === shown[0].permission) ? shown[0].permission : null

  return (
    <div className="flex min-w-0 flex-col gap-2 px-3 pt-1 pb-3 @md:pl-14">
      {changed.length > 0 && (
        <ul className="flex flex-col gap-2">
          {changed.map((tool) => (
            <ChangedTool key={tool.name} tool={tool} onReview={onReview && ((approve) => onReview(tool.name, approve))} />
          ))}
        </ul>
      )}
      {settled.length > 0 && (
        <>
          <div className="flex min-w-0 flex-col gap-2 @md:flex-row @md:items-center @md:gap-4">
            {settled.length >= SEARCH_FROM ? (
              <InputGroup className="@md:flex-1">
                <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
                <InputGroupInput type="search" aria-label={`Search ${server.name} tools`} placeholder={`Search ${settled.length} tools`} value={query} onChange={(event) => setQuery(event.target.value)} />
              </InputGroup>
            ) : null}
            <div className="flex items-center justify-between gap-3 @md:ms-auto">
              <span role="status" className="text-caption font-medium text-muted-foreground tabular-nums">{words.length ? `${shown.length} found` : "All tools"}</span>
              {shown.length > 0 && <PermissionPicker label={words.length ? "Permission for every tool found" : "Permission for every tool"} value={shared} onChange={(permission) => onPermission(shown.map((tool) => tool.name), permission)} />}
            </div>
          </div>
          {shown.length > 0 ? (
            // tabIndex makes a long list scroll from the keyboard.
            <ul tabIndex={shown.length >= SEARCH_FROM ? 0 : undefined} aria-label={`${server.name} tools`} className={cn("divide-y divide-border rounded-xs outline-none focus-visible:shadow-focus", shown.length >= SEARCH_FROM && "max-h-80 overflow-y-auto overscroll-contain [scrollbar-width:thin]")}>
              {shown.map((tool) => (
                <ToolRow key={tool.name} tool={tool} onPermission={(permission) => onPermission([tool.name], permission)} />
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-ui text-muted-foreground">No tool matches {query.trim()}</p>
          )}
        </>
      )}
      {onRemove && (
        <div className="-ml-3">
          <ConfirmButton variant="ghost" size="sm" onConfirm={onRemove} labels={{ confirm: `Remove ${server.name}?` }} className="text-ink-64 hover:text-foreground">Remove server</ConfirmButton>
        </div>
      )}
    </div>
  )
}

type McpServersProps = Omit<React.ComponentProps<"section">, "title"> & {
  servers: McpServer[]
  title?: string
  /** Servers whose tools show at first. */
  defaultOpen?: string[]
  onPermissionChange?: (serverId: string, tools: string[], permission: McpPermission) => void
  /** Called when a changed tool is approved or turned off. */
  onReview?: (serverId: string, tool: string, approve: boolean) => void
  /** Sign in, sign in again or retry, by the status of the server. */
  onConnect?: (serverId: string) => void
  onRemove?: (serverId: string) => void
  /** Adds the form. The address has been checked and is a full URL. Start the new tools at "ask", as the form promises. */
  onAdd?: (server: { name: string; url: string }) => void
  stroke?: boolean
}

function McpServers({ servers, title = "Tool servers", defaultOpen = [], onPermissionChange, onReview, onConnect, onRemove, onAdd, stroke = true, className, ...props }: McpServersProps) {
  const headingId = React.useId()
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const addRef = React.useRef<HTMLButtonElement>(null)
  const [adding, setAdding] = React.useState(false)
  const live = servers.filter((server) => server.status === "connected")

  const closeForm = () => {
    setAdding(false)
    addRef.current?.focus()
  }

  return (
    <section data-slot="mcp-servers" aria-labelledby={headingId} className={cn("@container flex w-full min-w-0 flex-col rounded-lg bg-card p-2 text-card-foreground", stroke && "shadow-ring", className)} {...props}>
      <header className="flex min-h-11 items-center gap-3 px-3">
        <div className="min-w-0 flex-1">
          <h3 id={headingId} ref={headingRef} tabIndex={-1} className="truncate text-title font-medium outline-none">{title}</h3>
          <p className="text-caption font-medium text-muted-foreground tabular-nums">
            {live.length} of {servers.length} connected
          </p>
        </div>
        {onAdd && (
          <Button ref={addRef} variant="secondary" size="sm" aria-expanded={adding} onClick={() => setAdding((open) => !open)}>
            <PlusIcon data-icon="inline-start" aria-hidden className={cn("transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", adding && "rotate-45")} />
            {adding ? "Cancel" : "Add server"}
          </Button>
        )}
      </header>

      {onAdd && (
        <Collapsible open={adding}>
          <CollapsibleContent>
            <AddServer
              taken={servers}
              onCancel={closeForm}
              onAdd={(server) => {
                closeForm()
                onAdd(server)
              }}
            />
          </CollapsibleContent>
        </Collapsible>
      )}

      {servers.length === 0 && !adding && <p className="px-3 py-8 text-center text-ui text-muted-foreground">No servers yet. Add one to give the agent more tools.</p>}

      <ul className="mt-1 flex flex-col">
        {servers.map((server) => {
          const { label, icon, action } = STATUS[server.status]
          const changed = server.tools.filter(hasChanged).length
          const on = server.tools.filter((tool) => tool.permission !== "off" && !hasChanged(tool)).length
          // A server without tools still opens, so it can be removed.
          const expandable = server.tools.length > 0 || !!onRemove
          const head = (
            <>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-sm bg-wash text-ui font-medium text-ink-3 [&_svg]:size-4">{server.icon ?? server.name.charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="flex min-w-0 items-center gap-1 text-label font-medium">
                  <span className="truncate">{server.name}</span>
                  {expandable && <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[260ms] ease-out-soft group-data-[panel-open]/server:rotate-90 motion-reduce:transition-none" />}
                </span>
                {/* A long host loses its start, because its end says who owns it. */}
                <span dir="rtl" className="block w-fit max-w-full truncate text-caption font-medium text-muted-foreground">
                  <bdi dir="ltr">{hostOf(server.url)}</bdi>
                </span>
              </span>
            </>
          )
          return (
            <li key={server.id}>
              <Collapsible defaultOpen={defaultOpen.includes(server.id)}>
                <div className="flex min-h-14 min-w-0 flex-wrap items-center gap-x-3 rounded-sm @md:flex-nowrap">
                  {expandable ? (
                    <CollapsibleTrigger className="group/server flex min-h-14 min-w-0 flex-1 basis-full items-center gap-3 px-3 text-start @md:basis-0 hover:bg-wash-faint motion-safe:active:not-data-disabled:scale-[0.99]">
                      {head}
                      <span className="flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground tabular-nums">
                        {changed > 0 && <Badge variant="warn">{changed} to review</Badge>}
                        {server.status === "connected" && <span className={cn(changed > 0 && "hidden @md:inline")}>{on} of {server.tools.length} tools on</span>}
                      </span>
                    </CollapsibleTrigger>
                  ) : (
                    <div className="flex min-h-14 min-w-0 flex-1 basis-full items-center gap-3 px-3 @md:basis-0">{head}</div>
                  )}
                  <span role="status" className={cn("inline-flex shrink-0 items-center gap-1.5 text-caption font-medium", server.status === "connected" ? "sr-only" : "@max-md:mb-3 @max-md:ms-14 @max-md:min-h-7", !action && "@md:me-3")}>
                    <StatusIcon aria-hidden status={icon} className="size-3.5" />
                    {label}
                  </span>
                  {action && onConnect && (
                    <Button variant="secondary" size="sm" onClick={() => onConnect(server.id)} aria-label={`${action}, ${server.name}`} className="me-3 @max-md:ms-auto @max-md:mb-3">{action}</Button>
                  )}
                </div>
                {server.error && server.status === "failed" && <p className="px-3 pb-3 text-ui font-normal text-pretty text-muted-foreground @md:pl-14">{server.error}</p>}
                {expandable && (
                  <CollapsibleContent>
                    <ToolList
                      server={server}
                      onPermission={(tools, permission) => onPermissionChange?.(server.id, tools, permission)}
                      onReview={onReview && ((tool, approve) => onReview(server.id, tool, approve))}
                      onRemove={onRemove && (() => {
                        headingRef.current?.focus({ preventScroll: true })
                        onRemove(server.id)
                      })}
                    />
                  </CollapsibleContent>
                )}
              </Collapsible>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function AddServer({ taken, onAdd, onCancel }: { taken: McpServer[]; onAdd: (server: { name: string; url: string }) => void; onCancel: () => void }) {
  const id = React.useId()
  const field = React.useRef<HTMLInputElement>(null)
  const [name, setName] = React.useState("")
  const [url, setUrl] = React.useState("")
  const [error, setError] = React.useState("")

  React.useEffect(() => field.current?.focus({ preventScroll: true }), [])

  return (
    <form
      noValidate
      className="mx-1 mt-1 mb-2 flex flex-col gap-3 rounded-sm bg-wash-faint p-3"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return
        event.stopPropagation()
        onCancel()
      }}
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = parseServerUrl(url)
        const problem = !parsed ? "Use a full address that starts with https://" : taken.some((server) => URL.canParse(server.url) && new URL(server.url).href === parsed.href) ? "This server is already in the list." : ""
        setError(problem)
        if (problem || !parsed) return field.current?.focus()
        onAdd({ name: name.trim() || parsed.hostname, url: parsed.href })
      }}
    >
      <div className="grid gap-3 @md:grid-cols-[2fr_1fr]">
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor={`${id}-url`}>Address</FieldLabel>
          <Input ref={field} id={`${id}-url`} type="url" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://mcp.example.com" value={url} aria-invalid={error ? true : undefined} aria-describedby={`${id}-help`} onChange={(event) => { setUrl(event.target.value); setError("") }} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
          <Input id={`${id}-name`} autoComplete="off" placeholder="Optional" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
      </div>
      <div className="flex flex-col gap-3 @md:flex-row @md:items-center">
        <div id={`${id}-help`} className="min-w-0 flex-1">
          {error ? <FieldError>{error}</FieldError> : <FieldDescription>New tools start at Ask, so nothing runs without you.</FieldDescription>}
        </div>
        <Button type="submit" size="sm" className="self-start">Connect</Button>
      </div>
    </form>
  )
}

export { McpServers, parseServerUrl }
export type { McpServersProps, McpServer, McpServerStatus, McpTool, McpPermission }
