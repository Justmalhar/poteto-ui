"use client"

import * as React from "react"
import { DatabaseIcon, FileTextIcon, GlobeIcon } from "lucide-react"
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

const doc = <FileTextIcon />

const SOURCES: TreeViewItem[] = [
  {
    id: "notion",
    label: "Notion",
    icon: <DatabaseIcon />,
    children: [
      { id: "handbook", label: "Engineering handbook", icon: doc },
      { id: "oncall", label: "On-call runbook", icon: doc },
      { id: "rfcs", label: "RFC archive", icon: doc },
    ],
  },
  {
    id: "web",
    label: "Websites",
    icon: <GlobeIcon />,
    children: [
      { id: "docs", label: "docs.acme.dev", icon: doc },
      { id: "status", label: "status.acme.dev", icon: doc, disabled: true, badge: "Blocked" },
    ],
  },
]

export default function TreeViewMulti() {
  const [selected, setSelected] = React.useState(["handbook", "docs"])
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2 rounded-lg bg-card p-2">
      <TreeView
        aria-label="Knowledge sources"
        items={SOURCES}
        selectionMode="multiple"
        defaultExpanded={["notion", "web"]}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <p className="px-2 pb-1 text-caption text-muted-foreground" aria-live="polite">
        {selected.length} of 5 sources indexed
      </p>
    </div>
  )
}
