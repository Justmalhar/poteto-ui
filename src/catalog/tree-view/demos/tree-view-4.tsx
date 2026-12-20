"use client"

import * as React from "react"
import { BoxIcon, FolderIcon, LayersIcon } from "lucide-react"
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

type Node = TreeViewItem & { children?: Node[] }

const ROOTS: Node[] = [
  { id: "prod", label: "production", icon: <LayersIcon />, hasChildren: true },
  { id: "staging", label: "staging", icon: <LayersIcon />, hasChildren: true },
  { id: "dev", label: "dev", icon: <LayersIcon />, hasChildren: true },
]

function fakeChildren(parent: string, depth: number): Node[] {
  const names = depth === 0 ? ["agents", "tools", "prompts"] : ["v3", "v2", "v1"]
  return names.map((n) => ({
    id: `${parent}/${n}`,
    label: n,
    icon: depth === 0 ? <FolderIcon /> : <BoxIcon />,
    hasChildren: depth === 0,
  }))
}

function patch(nodes: Node[], id: string, fn: (n: Node) => Node): Node[] {
  return nodes.map((n) => (n.id === id ? fn(n) : n.children ? { ...n, children: patch(n.children, id, fn) } : n))
}

export default function TreeViewLazy() {
  const [items, setItems] = React.useState(ROOTS)
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const load = (_: string[], item: TreeViewItem) => {
    if (!item.hasChildren || item.children || item.loading) return
    setItems((all) => patch(all, item.id, (n) => ({ ...n, loading: true })))
    const depth = item.id.split("/").length - 1
    timers.current.push(
      setTimeout(() => setItems((all) => patch(all, item.id, (n) => ({ ...n, loading: false, children: fakeChildren(n.id, depth) }))), 900)
    )
  }

  return (
    <div className="w-full max-w-[300px] rounded-lg bg-card p-2">
      <TreeView aria-label="Environments" items={items} onExpandedChange={load} />
    </div>
  )
}
