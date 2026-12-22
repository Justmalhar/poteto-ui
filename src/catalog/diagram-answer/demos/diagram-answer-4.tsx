"use client"

import * as React from "react"
import { DiagramAnswer, type DiagramData } from "@/components/generative/diagram-answer"
import { teamTree } from "@/components/generative/diagram-answer-data"

const broken: DiagramData = { ...teamTree, edges: [...teamTree.edges, { from: "ops", to: "legal" }] }

export default function DiagramAnswerTree() {
  const [data, setData] = React.useState(broken)
  return (
    <div className="w-full max-w-3xl rounded-xl bg-card p-3 @md:p-5">
      <DiagramAnswer data={data} direction="down" onRepair={() => setData(teamTree)} />
    </div>
  )
}
