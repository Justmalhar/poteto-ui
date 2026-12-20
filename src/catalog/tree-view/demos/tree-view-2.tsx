import { BotIcon, NetworkIcon, WrenchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

const bot = <BotIcon />
const tool = <WrenchIcon />

const AGENTS: TreeViewItem[] = [
  {
    id: "orchestrator",
    label: "release-orchestrator",
    icon: <NetworkIcon />,
    badge: <Badge variant="warn">Running</Badge>,
    children: [
      {
        id: "researcher",
        label: "changelog-researcher",
        icon: bot,
        badge: <Badge variant="ok">Done</Badge>,
        children: [
          { id: "gh", label: "list_merged_prs", icon: tool, badge: "38 calls" },
          { id: "diff", label: "read_diff", icon: tool, badge: "12 calls" },
        ],
      },
      {
        id: "writer",
        label: "notes-writer",
        icon: bot,
        badge: <Badge variant="warn">Running</Badge>,
        children: [{ id: "draft", label: "draft_section", icon: tool, badge: "4 calls" }],
      },
      { id: "qa", label: "link-checker", icon: bot, badge: <Badge variant="destructive">Failed</Badge>, children: [{ id: "http", label: "http_head", icon: tool, badge: "1 call" }] },
    ],
  },
]

export default function TreeViewAgents() {
  return (
    <div className="w-full max-w-[400px] rounded-lg bg-card p-2">
      <TreeView aria-label="Agent hierarchy" items={AGENTS} defaultExpanded={["orchestrator", "researcher", "writer"]} defaultSelected={["writer"]} />
    </div>
  )
}
