"use client"

import * as React from "react"
import { ChevronsUpDownIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useDashboardShell, useDashboardSidebarPlacement } from "@/components/dashboard/dashboard-shell"

type DashboardWorkspace = { id: string; name: string; plan?: string; avatar?: string }
type DashboardSidebarItem = { id: string; label: string; icon: LucideIcon; count?: number; href?: string }
type DashboardSidebarSection = { id: string; label?: string; items: DashboardSidebarItem[] }
type DashboardAgentStatus = "running" | "waiting" | "idle" | "error"
type DashboardPinnedAgent = {
  id: string
  name: string
  status: DashboardAgentStatus
  /** Controls the run switch. Leave it out and the sidebar keeps its own state. */
  paused?: boolean
  /** Starting switch state when paused is left out. */
  defaultPaused?: boolean
}
type DashboardUsage = { used: number; total: number; label?: string; note?: string }
type DashboardUser = { name: string; email: string; avatar?: string }

type DashboardSidebarProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  workspaces: DashboardWorkspace[]
  workspaceId?: string
  defaultWorkspaceId?: string
  onWorkspaceChange?: (id: string) => void
  sections: DashboardSidebarSection[]
  active?: string
  defaultActive?: string
  onActiveChange?: (id: string) => void
  agents?: DashboardPinnedAgent[]
  onAgentPausedChange?: (id: string, paused: boolean) => void
  usage?: DashboardUsage
  onUpgrade?: () => void
  user?: DashboardUser
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

const count = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const whole = new Intl.NumberFormat("en-US")
const STATUS_LABEL: Record<DashboardAgentStatus | "paused", string> = {
  running: "Running",
  waiting: "Waiting on you",
  idle: "Idle",
  error: "Failing",
  paused: "Paused",
}
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)
const subscribeNever = () => () => {}

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value ?? inner
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
}

function RailTip({ label, disabled, children }: { label: React.ReactNode; disabled?: boolean; children: React.ReactElement }) {
  return (
    <Tooltip disabled={disabled}>
      <TooltipTrigger render={children} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

function DashboardSidebar({
  workspaces,
  workspaceId,
  defaultWorkspaceId,
  onWorkspaceChange,
  sections,
  active,
  defaultActive,
  onActiveChange,
  agents = [],
  onAgentPausedChange,
  usage,
  onUpgrade,
  user,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: DashboardSidebarProps) {
  const placement = useDashboardSidebarPlacement()
  const shell = useDashboardShell()
  const inSheet = placement === "sheet"
  const [workspace, setWorkspace] = useControllable(workspaceId, defaultWorkspaceId ?? workspaces[0]?.id ?? "", onWorkspaceChange)
  const [current, setCurrent] = useControllable(active, defaultActive ?? sections[0]?.items[0]?.id ?? "", onActiveChange)
  const [collapsedState, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange)
  const [paused, setPaused] = React.useState(() => Object.fromEntries(agents.map((a) => [a.id, !!a.defaultPaused])))
  const collapsed = collapsedState && !inSheet
  const rootRef = React.useRef<HTMLDivElement>(null)
  const collapseRef = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)
  const ws = workspaces.find((w) => w.id === workspace) ?? workspaces[0]

  const flip = () => {
    refocus.current = !!rootRef.current?.contains(document.activeElement)
    setCollapsed(!collapsedState)
  }
  const toggle = React.useEffectEvent(flip)

  // Rows that differ between rail and full width (agent switches, usage, user) unmount on toggle.
  // Keep focus in the sidebar so the next Cmd+B still finds it.
  React.useLayoutEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    if (!rootRef.current?.contains(document.activeElement)) collapseRef.current?.focus()
  }, [collapsed])
  const mac = React.useSyncExternalStore(subscribeNever, isMac, () => false)

  React.useEffect(() => {
    if (inSheet) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      const root = rootRef.current
      // Scoped to this sidebar so several on one page, or the docs around it, keep their own shortcut.
      if (!root || !(root.contains(document.activeElement) || root.matches(":hover"))) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [inSheet])

  const select = (id: string) => {
    setCurrent(id)
    if (inSheet) shell?.setNavOpen(false)
  }
  const setAgentPaused = (id: string, next: boolean) => {
    setPaused((p) => ({ ...p, [id]: next }))
    onAgentPausedChange?.(id, next)
  }

  const shortcut = <Kbd>{mac ? "⌘" : "Ctrl"} B</Kbd>
  const ratio = usage ? Math.min(Math.max(usage.used / usage.total, 0), 1) : 0

  return (
    <div
      ref={rootRef}
      data-slot="dashboard-sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        "flex h-full min-h-0 flex-col gap-3 overflow-hidden pb-3 transition-[width] duration-[420ms] ease-fold motion-reduce:transition-none",
        // Centres the workspace row on the 48px page header; the inset header sits 8px lower.
        !inSheet && shell?.variant === "flat" ? "pt-1" : "pt-3",
        // The children take the rail width at once, so the icons hold still while the sidebar folds around them.
        inSheet ? "w-full" : collapsed ? "w-14 *:w-14" : "w-60",
        className,
      )}
      {...props}
    >
      <div className={cn("shrink-0", collapsed ? "px-2" : "px-3")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={collapsed ? `Workspace: ${ws?.name}. Switch workspace` : undefined}
                className={cn(
                  "press flex w-full items-center gap-2.5 rounded-sm text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus aria-expanded:bg-wash motion-reduce:transition-none",
                  collapsed ? "size-10 justify-center p-0" : "h-10 px-2",
                )}
              />
            }
          >
            {ws && <WorkspaceAvatar workspace={ws} />}
            {!collapsed && ws && (
              <>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label font-medium">{ws.name}</span>
                  {ws.plan && <span className="truncate text-caption text-muted-foreground">{ws.plan}</span>}
                </span>
                <ChevronsUpDownIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-60">
            <DropdownMenuRadioGroup value={workspace} onValueChange={(v) => setWorkspace(v as string)}>
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              {workspaces.map((w) => (
                <DropdownMenuRadioItem key={w.id} value={w.id} closeOnClick className="h-10">
                  <WorkspaceAvatar workspace={w} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{w.name}</span>
                    {w.plan && <span className="truncate text-caption text-muted-foreground">{w.plan}</span>}
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav aria-label="Dashboard" className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto", collapsed ? "px-2" : "px-3")}>
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-0.5">
            {section.label &&
              (collapsed ? (
                <div aria-hidden className="mx-auto mb-1 h-px w-5 bg-rule" />
              ) : (
                <h2 className="truncate px-3 pb-1 text-caption text-muted-foreground">{section.label}</h2>
              ))}
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <li key={item.id}>
                  <NavItem item={item} current={item.id === current} collapsed={collapsed} onSelect={select} />
                </li>
              ))}
            </ul>
          </div>
        ))}

        {agents.length > 0 && (
          <div className="flex flex-col gap-0.5">
            {collapsed ? (
              <div aria-hidden className="mx-auto mb-1 h-px w-5 bg-rule" />
            ) : (
              <h2 className="truncate px-3 pb-1 text-caption text-muted-foreground">Pinned agents</h2>
            )}
            <ul className="flex flex-col gap-0.5">
              {agents.map((agent) => {
                const isPaused = agent.paused ?? paused[agent.id] ?? false
                const status = isPaused ? "paused" : agent.status
                return (
                  <li key={agent.id}>
                    {collapsed ? (
                      <RailTip label={`${agent.name}, ${STATUS_LABEL[status].toLowerCase()}`}>
                        <span
                          tabIndex={0}
                          role="img"
                          aria-label={`${agent.name}, ${STATUS_LABEL[status].toLowerCase()}`}
                          className="relative mx-auto flex size-9 items-center justify-center rounded-full outline-none focus-visible:shadow-focus"
                        >
                          <span className="flex size-7 items-center justify-center rounded-full bg-wash text-meta font-medium text-ink-2">
                            {initials(agent.name)}
                          </span>
                          <StatusDot status={status} className="absolute right-1 bottom-1 ring-2 ring-card" />
                        </span>
                      </RailTip>
                    ) : (
                      <div className="flex h-8 items-center gap-2.5 rounded-full pr-1.5 pl-3">
                        <StatusDot status={status} />
                        <span className={cn("min-w-0 flex-1 truncate text-ui font-medium", isPaused && "text-muted-foreground")}>
                          {agent.name}
                          <span className="sr-only">, {STATUS_LABEL[status].toLowerCase()}</span>
                        </span>
                        <Switch
                          size="sm"
                          checked={!isPaused}
                          onCheckedChange={(on) => setAgentPaused(agent.id, !on)}
                          aria-label={`Run ${agent.name}`}
                        />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </nav>

      {usage &&
        (collapsed ? (
          <div className="flex shrink-0 justify-center px-2">
            <RailTip label={`${Math.round(ratio * 100)}% of ${usage.label ?? "credits"} used`}>
              <button
                type="button"
                onClick={onUpgrade}
                aria-label={`${Math.round(ratio * 100)}% of ${usage.label ?? "credits"} used. Upgrade`}
                className="press flex size-10 items-center justify-center rounded-full outline-none hover:bg-wash focus-visible:shadow-focus"
              >
                <UsageRing ratio={ratio} size={24} />
              </button>
            </RailTip>
          </div>
        ) : (
          <div className="mx-3 flex shrink-0 flex-col gap-3 rounded-md p-3 shadow-ring">
            <div className="flex items-center gap-3">
              <UsageRing ratio={ratio} size={36} showValue />
              <div className="min-w-0 flex-1">
                <p className="truncate text-ui font-medium">{usage.label ?? "Credits"}</p>
                <p className="truncate text-caption text-muted-foreground tabular-nums">
                  {whole.format(usage.used)} of {whole.format(usage.total)}
                </p>
              </div>
            </div>
            {usage.note && <p className="text-caption text-muted-foreground text-pretty">{usage.note}</p>}
            <Button size="sm" onClick={onUpgrade} className="w-full">
              Upgrade
            </Button>
          </div>
        ))}

      <div className={cn("flex shrink-0 gap-1", collapsed ? "flex-col items-center px-2" : "items-center px-3")}>
        {user &&
          (collapsed ? (
            <RailTip label={user.name}>
              <span tabIndex={0} aria-label={`Signed in as ${user.name}`} role="img" className="flex size-10 items-center justify-center rounded-full outline-none focus-visible:shadow-focus">
                <UserAvatar user={user} />
              </span>
            </RailTip>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2">
              <UserAvatar user={user} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-ui font-medium">{user.name}</span>
                <span className="truncate text-caption text-muted-foreground">{user.email}</span>
              </span>
            </div>
          ))}
        {!inSheet && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  ref={collapseRef}
                  variant="ghost"
                  size="icon-sm"
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  aria-expanded={!collapsed}
                  onClick={flip}
                  className={cn("text-ink-3 hover:text-foreground aria-expanded:not-hover:bg-transparent", !user && !collapsed && "ml-auto")}
                />
              }
            >
              {collapsed ? <PanelLeftOpenIcon aria-hidden /> : <PanelLeftCloseIcon aria-hidden />}
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? "Expand" : "Collapse"}
              {shortcut}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

function NavItem({
  item,
  current,
  collapsed,
  onSelect,
}: {
  item: DashboardSidebarItem
  current: boolean
  collapsed: boolean
  onSelect: (id: string) => void
}) {
  const Icon = item.icon
  const shared = {
    "aria-current": current ? ("page" as const) : undefined,
    "aria-label": collapsed ? (item.count ? `${item.label}, ${whole.format(item.count)}` : item.label) : undefined,
    onClick: () => onSelect(item.id),
    className: cn(
      "press flex h-8 w-full items-center gap-2.5 rounded-full text-ui font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:bg-wash hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none",
      collapsed ? "mx-auto size-9 justify-center" : "px-3",
      current && "bg-wash-on text-foreground hover:bg-wash-on",
    ),
  }
  const body = (
    <>
      <span className="relative flex shrink-0">
        <Icon aria-hidden className={cn("size-4 text-ink-3", current && "text-foreground")} />
        {collapsed && !!item.count && <span aria-hidden className="absolute -top-0.5 -right-1 size-1.5 rounded-full bg-foreground" />}
      </span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
          {!!item.count && <span className="text-meta text-muted-foreground tabular-nums">{count.format(item.count)}</span>}
        </>
      )}
    </>
  )
  const el = item.href ? (
    <a href={item.href} {...shared}>
      {body}
    </a>
  ) : (
    <button type="button" {...shared}>
      {body}
    </button>
  )
  // Always wrapped so the focused item survives a collapse toggle.
  return (
    <RailTip
      disabled={!collapsed}
      label={
        <>
          {item.label}
          {!!item.count && <span className="tabular-nums opacity-64">{count.format(item.count)}</span>}
        </>
      }
    >
      {el}
    </RailTip>
  )
}

function WorkspaceAvatar({ workspace }: { workspace: DashboardWorkspace }) {
  return (
    <Avatar size="sm" className="size-7 rounded-xs after:rounded-xs">
      {workspace.avatar && <AvatarImage src={workspace.avatar} alt="" className="rounded-xs" />}
      <AvatarFallback className="rounded-xs bg-primary text-primary-foreground">{initials(workspace.name)}</AvatarFallback>
    </Avatar>
  )
}

function UserAvatar({ user }: { user: DashboardUser }) {
  return (
    <Avatar size="sm" className="size-7">
      {user.avatar && <AvatarImage src={user.avatar} alt="" />}
      <AvatarFallback>{initials(user.name)}</AvatarFallback>
    </Avatar>
  )
}

function StatusDot({ status, className }: { status: DashboardAgentStatus | "paused"; className?: string }) {
  return (
    <span aria-hidden className={cn("relative flex size-2 shrink-0", className)}>
      {status === "running" && <span className="absolute inset-0 animate-ping rounded-full bg-ok opacity-60 motion-reduce:hidden" />}
      <span
        className={cn(
          "relative size-2 rounded-full",
          status === "running" && "bg-ok",
          status === "waiting" && "bg-warn",
          status === "idle" && "bg-ink-52",
          status === "error" && "bg-destructive",
          status === "paused" && "text-ink-52 shadow-[inset_0_0_0_1.5px_currentColor]",
        )}
      />
    </span>
  )
}

function UsageRing({ ratio, size, showValue = false }: { ratio: number; size: number; showValue?: boolean }) {
  const r = 15
  const c = 2 * Math.PI * r
  const tone = ratio >= 0.9 ? "stroke-destructive" : ratio >= 0.75 ? "stroke-warn" : "stroke-foreground"
  return (
    <span aria-hidden className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="size-full -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" className="stroke-track" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          className={cn(tone, "transition-[stroke-dashoffset] duration-[820ms] ease-fold motion-reduce:transition-none")}
        />
      </svg>
      {showValue && <span className="absolute text-meta font-medium tabular-nums">{Math.round(ratio * 100)}</span>}
    </span>
  )
}

export { DashboardSidebar }
export type {
  DashboardSidebarProps,
  DashboardWorkspace,
  DashboardSidebarItem,
  DashboardSidebarSection,
  DashboardPinnedAgent,
  DashboardAgentStatus,
  DashboardUsage,
  DashboardUser,
}
