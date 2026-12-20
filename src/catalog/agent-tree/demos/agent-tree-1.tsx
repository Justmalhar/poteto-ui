"use client"

import * as React from "react"
import { AgentTree, type AgentNode } from "@/components/dashboard/agent-tree"
import { AGENT_TREE } from "@/components/dashboard/agent-tree-data"

function approve(node: AgentNode, id: string): AgentNode {
  if (node.id === id) return { ...node, status: "running", approval: undefined }
  return { ...node, children: node.children?.map((c) => approve(c, id)) }
}

export default function AgentTreeDemo() {
  const [root, setRoot] = React.useState(AGENT_TREE)
  return (
    <div className="w-full max-w-[1000px]">
      <AgentTree root={root} onApprove={(id) => setRoot((r) => approve(r, id))} />
    </div>
  )
}
