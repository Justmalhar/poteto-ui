"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BrainIcon, ChevronLeftIcon, ChevronRightIcon, CpuIcon, DatabaseIcon, PlugIcon, SettingsIcon, UserRoundPenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Memory } from "@/components/ai/memory-chips"
import { DataSection, MemorySection, ToolsSection } from "@/components/templates/chat-settings-account"
import { CONNECTORS, DEFAULTS, MEMORIES, SECTIONS, type ConnectorState, type SectionId, type Settings } from "@/components/templates/chat-settings-data"
import { GeneralSection, ModelSection, PersonalizationSection } from "@/components/templates/chat-settings-preferences"

const ICONS: Record<SectionId, React.ReactNode> = {
  general: <SettingsIcon aria-hidden />,
  personalization: <UserRoundPenIcon aria-hidden />,
  model: <CpuIcon aria-hidden />,
  memory: <BrainIcon aria-hidden />,
  tools: <PlugIcon aria-hidden />,
  data: <DatabaseIcon aria-hidden />,
}

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type ChatSettingsProps = React.ComponentProps<"div"> & {
  defaultSection?: SectionId
  defaultSettings?: Settings
  memories?: Memory[]
}

function ChatSettings({ defaultSection = "general", defaultSettings = DEFAULTS, memories: initialMemories = MEMORIES, className, ...props }: ChatSettingsProps) {
  const reduce = useReducedMotion()
  const [section, setSection] = React.useState<SectionId>(defaultSection)
  const [drilled, setDrilled] = React.useState(false)
  const [saved, setSaved] = React.useState(defaultSettings)
  const [draft, setDraft] = React.useState(defaultSettings)
  const [saving, setSaving] = React.useState(false)
  const [memories, setMemories] = React.useState(initialMemories)
  const [chats, setChats] = React.useState(128)
  const [connections, setConnections] = React.useState<Record<string, ConnectorState>>(() =>
    Object.fromEntries(CONNECTORS.map((c) => [c.id, c.initial]))
  )
  const navRef = React.useRef<HTMLElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft)
  const meta = SECTIONS.find((s) => s.id === section)!

  const patch = (next: Partial<Settings>) => setDraft((prev) => ({ ...prev, ...next }))

  React.useEffect(() => {
    if (!saving) return
    const timer = setTimeout(() => {
      setSaved(draft)
      setSaving(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [saving, draft])

  const connecting = Object.entries(connections).find(([, state]) => state === "connecting")?.[0]
  React.useEffect(() => {
    if (!connecting) return
    const timer = setTimeout(() => setConnections((prev) => ({ ...prev, [connecting]: "connected" })), 900)
    return () => clearTimeout(timer)
  }, [connecting])

  const toggleConnection = (id: string) =>
    setConnections((prev) => ({ ...prev, [id]: prev[id] === "connected" ? "idle" : prev[id] === "idle" ? "connecting" : prev[id] }))

  const exportHref = React.useMemo(
    () => `data:application/json,${encodeURIComponent(JSON.stringify({ settings: saved, memories: memories.map((m) => m.text), chats }, null, 2))}`,
    [saved, memories, chats]
  )

  const open = (id: SectionId) => {
    setSection(id)
    setDrilled(true)
  }

  // Up and Down move between sections, the way a settings sidebar does on the desktop.
  const onNavKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const items = Array.from(navRef.current?.querySelectorAll<HTMLButtonElement>("button[data-section]") ?? [])
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    event.preventDefault()
    items[(at + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus()
  }

  const shared = { draft, patch, container: rootRef }
  const body = {
    general: <GeneralSection {...shared} />,
    personalization: <PersonalizationSection {...shared} />,
    model: <ModelSection {...shared} />,
    memory: (
      <MemorySection
        {...shared}
        memories={memories}
        onForget={(id) => setMemories((prev) => prev.filter((m) => m.id !== id))}
        onClear={() => setMemories([])}
      />
    ),
    tools: <ToolsSection {...shared} connections={connections} onConnect={toggleConnection} />,
    data: <DataSection {...shared} chats={chats} onDeleteChats={() => setChats(0)} exportHref={exportHref} />,
  }[section]

  return (
    <div ref={rootRef} data-slot="chat-settings" className={cn("@container/settings relative flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <nav
        ref={navRef}
        aria-label="Settings sections"
        onKeyDown={onNavKey}
        className={cn("min-h-0 w-full shrink-0 flex-col gap-1 overflow-y-auto bg-stage p-3 @2xl/settings:flex @2xl/settings:w-60", drilled ? "hidden" : "flex")}
      >
        <h1 className="px-2.5 pt-1 pb-3 font-display text-heading font-semibold tracking-tight text-foreground">Settings</h1>
        {SECTIONS.map((s) => {
          const active = s.id === section
          return (
            <button
              key={s.id}
              type="button"
              data-section={s.id}
              aria-current={active ? "page" : undefined}
              onClick={() => open(s.id)}
              className={cn(
                "press focus-ring group/nav flex min-h-11 items-center gap-3 rounded-sm px-2.5 text-left transition-colors duration-[160ms] hover:bg-wash-firm [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-3",
                "@2xl/settings:min-h-9 @2xl/settings:aria-[current=page]:bg-card @2xl/settings:aria-[current=page]:shadow-ring @2xl/settings:aria-[current=page]:[&_svg]:text-signal"
              )}
            >
              {ICONS[s.id]}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label font-medium text-foreground @2xl/settings:text-ui">{s.label}</span>
                <span className="truncate text-caption text-muted-foreground @2xl/settings:hidden">{s.description}</span>
              </span>
              <ChevronRightIcon className="@2xl/settings:hidden" />
            </button>
          )
        })}
      </nav>

      <div className={cn("relative min-h-0 min-w-0 flex-1 flex-col @2xl/settings:flex", drilled ? "flex" : "hidden")}>
        <header className="flex h-12 shrink-0 items-center gap-1 px-2 @2xl/settings:hidden">
          <Button variant="ghost" size="sm" onClick={() => setDrilled(false)} className="text-ink-64 hover:text-foreground">
            <ChevronLeftIcon aria-hidden data-icon="inline-start" />
            Settings
          </Button>
        </header>
        <div className="@container min-h-0 flex-1 overflow-y-auto">
          <div key={section} className="mx-auto w-full max-w-[680px] px-4 pt-2 pb-28 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none @2xl/settings:px-8 @2xl/settings:pt-4">
            <h2 className="text-heading font-medium text-foreground">{meta.label}</h2>
            <p className="pt-1 text-ui text-muted-foreground">{meta.description}</p>
            <div className="pt-2">{body}</div>
          </div>
        </div>

        <AnimatePresence>
          {dirty && (
            <motion.div
              role="region"
              aria-label="Unsaved changes"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, y: 16, transition: { duration: 0.22, ease: [0.55, 0, 0.75, 0.4] } }}
              transition={reduce ? { duration: 0.16 } : snappy}
              className="absolute inset-x-3 bottom-3 z-10 mx-auto flex max-w-[520px] items-center gap-2 rounded-full bg-popover py-1.5 pr-1.5 pl-4 [--card:var(--popover)] shadow-float"
            >
              <span className="min-w-0 flex-1 truncate text-ui text-foreground">Unsaved changes</span>
              <Button variant="ghost" size="sm" onClick={() => setDraft(saved)} disabled={saving}>
                Discard
              </Button>
              <Button size="sm" onClick={() => setSaving(true)} loading={saving} className="min-w-16">
                Save
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export { ChatSettings }
export type { ChatSettingsProps }
