"use client"

import { DataGrid } from "@/components/dashboard/data-grid"
import { COMPANY_COLUMNS, findAnswer, makeCompanies } from "@/catalog/data-grid/companies"
import { useEnrichment } from "@/catalog/data-grid/use-enrichment"

const COLUMNS = COMPANY_COLUMNS.filter((column) => ["name", "size", "contact", "site"].includes(column.id))
const ROWS = makeCompanies(60)

export default function DataGridAsk() {
  const grid = useEnrichment({ rows: ROWS, columns: COLUMNS, find: findAnswer, slots: 6 })
  return <DataGrid {...grid} label="New leads" title="New leads" description="Try five rows, see the cost, then run the rest" height={396} className="w-full max-w-[760px]" />
}
