"use client"

import { BarChart3Icon, BotIcon, DatabaseIcon, FlaskConicalIcon, KeyRoundIcon, SearchIcon, SettingsIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardSidebar, type DashboardSidebarSection, type DashboardWorkspace } from "@/components/dashboard/dashboard-sidebar"
import { RANGES, type DashboardRange } from "@/components/dashboard/usage-dashboard-data"

const WORKSPACES: DashboardWorkspace[] = [{ id: "acme", name: "Acme AI", plan: "Team plan" }]

const SECTIONS: DashboardSidebarSection[] = [
  {
    id: "platform",
    items: [
      { id: "usage", label: "Usage", icon: BarChart3Icon },
      { id: "runs", label: "Agent runs", icon: BotIcon },
      { id: "evals", label: "Evals", icon: FlaskConicalIcon },
      { id: "knowledge", label: "Knowledge base", icon: DatabaseIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

/** The platform sidebar the four sample pages share. Pass `active` from state so the docked and sheet copies agree. */
function PlatformSidebar({ active, onActiveChange }: { active: string; onActiveChange: (id: string) => void }) {
  return <DashboardSidebar workspaces={WORKSPACES} sections={SECTIONS} active={active} onActiveChange={onActiveChange} />
}

function RangeToggle({ value, onValueChange }: { value: DashboardRange; onValueChange: (range: DashboardRange) => void }) {
  return (
    <ToggleGroup
      aria-label="Date range"
      value={[value]}
      onValueChange={(next) => next[0] && onValueChange(next[0] as DashboardRange)}
      className="bg-card shadow-ring"
    >
      {RANGES.map((r) => (
        <ToggleGroupItem key={r} value={r} size="sm">
          {r}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function SearchField({ value, onValueChange, placeholder }: { value: string; onValueChange: (value: string) => void; placeholder: string }) {
  return (
    <InputGroup className="h-8 w-auto min-w-40 flex-1 bg-card @2xl/shell:w-56 @2xl/shell:flex-none">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput value={value} onChange={(e) => onValueChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </InputGroup>
  )
}

export { PlatformSidebar, RangeToggle, SearchField }
