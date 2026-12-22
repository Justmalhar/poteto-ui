"use client"

import { DataGrid, type GridRow } from "@/components/dashboard/data-grid"
import { COMPANY_COLUMNS, findAnswer, makeCompanies, partlyFilled } from "@/catalog/data-grid/companies"
import { useEnrichment } from "@/catalog/data-grid/use-enrichment"

const FILLED = partlyFilled(makeCompanies(500), 6)
// Someone already corrected one contact, and four cells are in work.
const ROWS: GridRow[] = FILLED.map((row, i) => {
  if (i === 3) return { ...row, answers: { ...row.answers, contact: { status: "edited", value: "Marta Kovacs", was: { status: "filled", value: "Noor Haddad", reason: "Named on the team page." } } } }
  return row
})
const WAITING = ROWS.reduce((n, row) => n + Object.values(row.answers ?? {}).filter((cell) => cell.status === "waiting").length, 0)
const RUN = { status: "running", done: 1500 - WAITING, total: 1500, cost: (1500 - WAITING) * 0.0117 } as const

export default function DataGridCompanies() {
  const grid = useEnrichment({ rows: ROWS, columns: COMPANY_COLUMNS, run: RUN, find: findAnswer, slots: 3 })
  return <DataGrid {...grid} label="Companies" title="Prospect list" description="An agent looks up size, funding and a contact for each company" height={468} className="w-full max-w-[1000px]" />
}
