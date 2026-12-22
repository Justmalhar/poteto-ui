import type * as React from "react"
import { BookOpenIcon, BotIcon, CodeIcon, MessageSquareIcon, MicIcon, ShieldCheckIcon, TerminalIcon } from "lucide-react"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type SiteHeaderPage = { label: string; href: string; description?: string; icon?: React.ReactNode }
type SiteHeaderMenu = {
  label: string
  pages: SiteHeaderPage[]
  feature?: { label: string; description?: string; href: string; media?: React.ReactNode }
}
type SiteHeaderLink = SiteHeaderPage | SiteHeaderMenu

const STEPS: { status: Status; label: string }[] = [
  { status: "done", label: "Read 14 tickets" },
  { status: "done", label: "Draft 14 replies" },
  { status: "waiting", label: "Send 14 replies" },
]

function RunPreview() {
  return (
    <span className="flex flex-col gap-2.5 rounded-sm bg-card p-3 shadow-ring">
      {STEPS.map((step) => (
        <span key={step.label} className="flex items-center gap-2 text-caption font-medium">
          <StatusIcon status={step.status} />
          {step.label}
        </span>
      ))}
    </span>
  )
}

const SITE_LINKS: SiteHeaderLink[] = [
  {
    label: "Product",
    pages: [
      { label: "Assistant", href: "#assistant", description: "Answers with sources you can check", icon: <MessageSquareIcon /> },
      { label: "Agents", href: "#agents", description: "Hand off work and approve each step", icon: <BotIcon /> },
      { label: "Voice", href: "#voice", description: "Talk it through and keep the notes", icon: <MicIcon /> },
      { label: "Security", href: "#security", description: "Roles, audit log and data region", icon: <ShieldCheckIcon /> },
    ],
    feature: { label: "Agents that wait for a yes", description: "See how approvals work", href: "#approvals", media: <RunPreview /> },
  },
  {
    label: "Developers",
    pages: [
      { label: "Quickstart", href: "#quickstart", description: "First streamed answer in a few lines", icon: <TerminalIcon /> },
      { label: "API reference", href: "#api", description: "Every endpoint, with examples", icon: <CodeIcon /> },
      { label: "Guides", href: "#guides", description: "Tools, streaming and evals", icon: <BookOpenIcon /> },
    ],
  },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
]

export { SITE_LINKS }
export type { SiteHeaderLink, SiteHeaderMenu, SiteHeaderPage }
