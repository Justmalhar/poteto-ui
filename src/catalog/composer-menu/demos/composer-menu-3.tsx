"use client"

import * as React from "react"
import { CircleDotIcon, GitBranchIcon, HashIcon } from "lucide-react"
import { Composer } from "@/components/ai/composer"
import { ComposerMenu, ComposerMenuButton, type ComposerMenuItem } from "@/components/ai/composer-menu"

const ISSUES = [
  ["PAY-412", "Refund webhook fires twice"],
  ["PAY-398", "Card form loses focus on error"],
  ["PAY-377", "Receipts miss the tax line"],
  ["OPS-91", "Rotate the staging keys"],
]
const BRANCHES = ["main", "fix-refund-webhook", "receipt-tax-line"]
const CHANNELS = ["payments", "on-call", "release-notes"]

const SOURCES: ComposerMenuItem[] = [
  { value: "issues", label: "Issues", description: "Linear", icon: <CircleDotIcon />, items: [] },
  { value: "branches", label: "Branches", description: "tidewater/checkout", icon: <GitBranchIcon />, items: [] },
  { value: "channels", label: "Channels", description: "Slack", icon: <HashIcon />, items: [] },
]

const REMOTE: Record<string, ComposerMenuItem[]> = {
  issues: ISSUES.map(([value, description]) => ({ value, description, icon: <CircleDotIcon /> })),
  branches: BRANCHES.map((value) => ({ value, icon: <GitBranchIcon /> })),
  channels: CHANNELS.map((value) => ({ value, icon: <HashIcon /> })),
}

const matches = (items: ComposerMenuItem[], query: string) =>
  items.filter((item) => `${item.label ?? ""} ${item.value} ${item.description ?? ""}`.toLowerCase().includes(query.toLowerCase()))

export default function ComposerMenuRemote() {
  const [draft, setDraft] = React.useState("")
  const [state, setState] = React.useState<{ items: ComposerMenuItem[]; loading: boolean; error?: string }>({ items: SOURCES, loading: false })
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const failed = React.useRef(false)

  const search = (query: string, [source]: string[]) => {
    clearTimeout(timer.current)
    if (!source) return setState({ items: matches(SOURCES, query), loading: false })
    const show = (items: ComposerMenuItem[], rest: { loading: boolean; error?: string }) =>
      setState({ items: SOURCES.map((entry) => (entry.value === source ? { ...entry, items } : entry)), ...rest })
    show([], { loading: true })
    timer.current = setTimeout(() => {
      // Slack fails once, so the retry has something to recover from.
      if (source === "channels" && !failed.current) {
        failed.current = true
        return show([], { loading: false, error: "Slack did not answer" })
      }
      show(matches(REMOTE[source], query), { loading: false })
    }, 700)
  }

  return (
    <ComposerMenu value={draft} triggers={[{ char: "@", label: "Sources", onSearch: search, ...state }]} className="max-w-[560px]">
      <Composer
        value={draft}
        onValueChange={setDraft}
        placeholder="Type @ to add a source"
        tools={<ComposerMenuButton trigger="@" aria-label="Mention a source" className="size-9" />}
      />
    </ComposerMenu>
  )
}
