"use client"

import { DataGrid, type GridColumn } from "@/components/dashboard/data-grid"
import { COMPANY_COLUMNS, findAnswer, makeCompanies, partlyFilled } from "@/catalog/data-grid/companies"
import { useEnrichment } from "@/catalog/data-grid/use-enrichment"

const COLUMNS: GridColumn[] = COMPANY_COLUMNS.map((column) => (column.id === "industry" ? { ...column, frozen: true } : column))
const ROWS = partlyFilled(makeCompanies(5000), 1e9)

export default function DataGridLarge() {
  const grid = useEnrichment({ rows: ROWS, columns: COLUMNS, find: findAnswer })
  return <DataGrid {...grid} label="All accounts" title="All accounts" description="5,000 rows, with the industry frozen beside the company" height={504} className="w-full max-w-[880px]" />
}
