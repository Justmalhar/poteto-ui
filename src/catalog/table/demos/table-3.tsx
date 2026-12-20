"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const runs = [
  { id: "run_8f2a", task: "Nightly eval suite", status: "ok" as const, label: "Passed" },
  { id: "run_8f29", task: "Regression on long context", status: "warn" as const, label: "Flaky" },
  { id: "run_8f27", task: "Tool use benchmark", status: "destructive" as const, label: "Failed" },
]

export default function TableSelectable() {
  const [selected, setSelected] = useState("run_8f29")
  return (
    <Table className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Run</TableHead>
          <TableHead>Task</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {runs.map((run) => (
          <TableRow
            key={run.id}
            aria-selected={selected === run.id}
            onClick={() => setSelected(run.id)}
            className="cursor-pointer"
          >
            <TableCell className="font-mono text-caption text-muted-foreground">{run.id}</TableCell>
            <TableCell className="font-medium">{run.task}</TableCell>
            <TableCell><Badge variant={run.status}>{run.label}</Badge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
