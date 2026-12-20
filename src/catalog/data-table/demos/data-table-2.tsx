"use client"

import * as React from "react"
import { RotateCcwIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable } from "@/components/dashboard/data-table"
import { AGENT_RUNS, RUN_COLUMNS, type AgentRunRow } from "@/components/dashboard/data-table-data"

export default function DataTableSelection() {
  const [runs, setRuns] = React.useState(() => AGENT_RUNS.slice(0, 24))
  const retry = (picked: AgentRunRow[]) => {
    const ids = new Set(picked.map((r) => r.id))
    setRuns((all) => all.map((r) => (ids.has(r.id) ? { ...r, status: "queued", duration: 0 } : r)))
  }
  return (
    <DashboardPanel title="Run triage" description="Pick runs to retry or delete in one go" className="w-full max-w-[880px]">
      <DataTable
        label="Runs to triage"
        columns={RUN_COLUMNS}
        data={runs}
        getRowId={(r) => r.id}
        selectable
        searchPlaceholder="Search runs"
        defaultSort={{ id: "status", desc: false }}
        minWidth={760}
        bulkActions={(picked, clear) => (
          <>
            <Button size="sm" variant="secondary" onClick={() => { retry(picked); clear() }}>
              <RotateCcwIcon data-icon="inline-start" />
              Retry
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                const ids = new Set(picked.map((r) => r.id))
                setRuns((all) => all.filter((r) => !ids.has(r.id)))
                clear()
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          </>
        )}
      />
    </DashboardPanel>
  )
}
