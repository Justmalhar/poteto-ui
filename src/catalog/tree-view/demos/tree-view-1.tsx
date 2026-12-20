import { FileCodeIcon, FileJsonIcon, FileTextIcon, FolderIcon } from "lucide-react"
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

const folder = <FolderIcon />
const ts = <FileCodeIcon />

const FILES: TreeViewItem[] = [
  {
    id: "src",
    label: "src",
    icon: folder,
    children: [
      {
        id: "agents",
        label: "agents",
        icon: folder,
        children: [
          { id: "triage.ts", label: "triage.ts", icon: ts, badge: "M" },
          { id: "reviewer.ts", label: "reviewer.ts", icon: ts },
          { id: "planner.ts", label: "planner.ts", icon: ts, badge: "A" },
        ],
      },
      {
        id: "tools",
        label: "tools",
        icon: folder,
        children: [
          { id: "search.ts", label: "search.ts", icon: ts },
          { id: "fetch-page.ts", label: "fetch-page.ts", icon: ts },
        ],
      },
      { id: "index.ts", label: "index.ts", icon: ts },
    ],
  },
  { id: "evals", label: "evals", icon: folder, children: [{ id: "golden.jsonl", label: "golden.jsonl", icon: <FileJsonIcon /> }] },
  { id: "package.json", label: "package.json", icon: <FileJsonIcon /> },
  { id: "README.md", label: "README.md", icon: <FileTextIcon /> },
]

export default function TreeViewFiles() {
  return (
    <div className="w-full max-w-[300px] rounded-lg bg-card p-2">
      <TreeView aria-label="Project files" items={FILES} defaultExpanded={["src", "agents"]} defaultSelected={["triage.ts"]} />
    </div>
  )
}
