"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { AgentTreeCard, rollup } from "@/components/dashboard/agent-tree-card"

type AgentNodeStatus = "running" | "done" | "failed" | "waiting" | "queued"

type AgentNode = {
  id: string
  name: string
  model?: string
  status: AgentNodeStatus
  /** This agent's own spend in USD. Parents show it plus everything below them. */
  cost: number
  /** Seconds the agent has run. */
  elapsed: number
  /** What the agent is waiting for a person to approve, when its status is waiting. */
  approval?: string
  children?: AgentNode[]
}

type Fold = { collapsed: Set<string>; toggle: (id: string) => void; onApprove?: (id: string) => void }

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })

// Children stack under their parent with an elbow connector into each card.
function Stack({ nodes, fold }: { nodes: AgentNode[]; fold: Fold }) {
  return (
    <ul className="flex w-full flex-col">
      {nodes.map((n) => (
        <li
          key={n.id}
          className="relative pt-2 pl-7 before:absolute before:top-0 before:left-3.5 before:h-8 before:w-3.5 before:rounded-bl-sm before:border-b before:border-l before:border-rule after:absolute after:top-0 after:bottom-0 after:left-3.5 after:w-px after:bg-rule last:after:hidden"
        >
          <Branch node={n} fold={fold} />
        </li>
      ))}
    </ul>
  )
}

function Branch({ node, fold, fan = false, cardClassName }: { node: AgentNode; fold: Fold; fan?: boolean; cardClassName?: string }) {
  const open = !fold.collapsed.has(node.id)
  const kids = node.children ?? []
  return (
    <div className={cn("flex min-w-0 flex-col", fan && "items-center")}>
      <AgentTreeCard node={node} open={open} onToggle={() => fold.toggle(node.id)} onApprove={fold.onApprove} className={cn("w-full", cardClassName)} />
      {open && kids.length > 0 && fan && (
        <ul className="relative flex items-start justify-center pt-5 before:absolute before:top-0 before:left-1/2 before:h-5 before:w-px before:bg-rule">
          {kids.map((c) => (
            <li
              key={c.id}
              className="relative flex w-60 flex-col px-1.5 pt-5 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-rule first:before:left-1/2 last:before:right-1/2 after:absolute after:top-0 after:left-1/2 after:h-5 after:w-px after:bg-rule"
            >
              <Branch node={c} fold={fold} />
            </li>
          ))}
        </ul>
      )}
      {open && kids.length > 0 && !fan && <Stack nodes={kids} fold={fold} />}
    </div>
  )
}

type AgentTreeProps = Omit<DashboardPanelProps, "title"> & {
  root: AgentNode
  title?: React.ReactNode
  /** Ids of agents whose sub-agents start folded. */
  defaultCollapsed?: string[]
  onApprove?: (id: string) => void
}

function AgentTree({ root, title = "Agent tree", defaultCollapsed = [], onApprove, ...props }: AgentTreeProps) {
  const [collapsed, setCollapsed] = React.useState(() => new Set(defaultCollapsed))
  const fold: Fold = {
    collapsed,
    onApprove,
    toggle: (id) =>
      setCollapsed((prev) => {
        const next = new Set(prev)
        if (!next.delete(id)) next.add(id)
        return next
      }),
  }
  let count = 0
  let waiting = 0
  const walk = (n: AgentNode) => {
    count += 1
    if (n.status === "waiting") waiting += 1
    n.children?.forEach(walk)
  }
  walk(root)

  return (
    <DashboardPanel
      title={title}
      description={`${count} agents, ${usd.format(rollup(root))} so far${waiting ? `, ${waiting} waiting on you` : ""}`}
      {...props}
    >
      <div className="-m-1 hidden overflow-x-auto p-1 @3xl/panel:block">
        <div className="mx-auto w-max min-w-full">
          <Branch node={root} fold={fold} fan cardClassName="w-64" />
        </div>
      </div>
      <div className="@3xl/panel:hidden">
        <Branch node={root} fold={fold} />
      </div>
    </DashboardPanel>
  )
}

export { AgentTree }
export type { AgentNode, AgentNodeStatus, AgentTreeProps }
