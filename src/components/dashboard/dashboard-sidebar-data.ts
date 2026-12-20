import { ActivityIcon, BotIcon, CoinsIcon, GaugeIcon, KeyRoundIcon, LayoutDashboardIcon, ScrollTextIcon, SettingsIcon } from "lucide-react"
import type {
  DashboardPinnedAgent,
  DashboardSidebarSection,
  DashboardUsage,
  DashboardUser,
  DashboardWorkspace,
} from "@/components/dashboard/dashboard-sidebar"

export const sampleWorkspaces: DashboardWorkspace[] = [
  { id: "acme", name: "Acme AI", plan: "Team plan" },
  { id: "lab", name: "Research Lab", plan: "Pro plan" },
  { id: "side", name: "Weekend Project", plan: "Free plan" },
]

export const sampleSections: DashboardSidebarSection[] = [
  {
    id: "monitor",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
      { id: "runs", label: "Agent runs", icon: ActivityIcon, count: 128 },
      { id: "agents", label: "Agents", icon: BotIcon, count: 12 },
      { id: "logs", label: "Logs", icon: ScrollTextIcon },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "usage", label: "Usage", icon: GaugeIcon },
      { id: "billing", label: "Billing", icon: CoinsIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon, count: 4 },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

export const sampleAgents: DashboardPinnedAgent[] = [
  { id: "triage", name: "Support triage", status: "running" },
  { id: "research", name: "Market research", status: "idle" },
  { id: "billing-sync", name: "Billing sync", status: "error" },
  { id: "digest", name: "Weekly digest", status: "idle", defaultPaused: true },
]

export const sampleUsage: DashboardUsage = {
  used: 14_200,
  total: 20_000,
  label: "Credits",
}

export const sampleUser: DashboardUser = { name: "Rin Takahashi", email: "rin@acme.ai" }
