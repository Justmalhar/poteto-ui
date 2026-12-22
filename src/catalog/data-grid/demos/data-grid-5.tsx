"use client"

import { DataGrid } from "@/components/dashboard/data-grid"
import { COMPANY_COLUMNS, findAnswer, makeCompanies, partlyFilled } from "@/catalog/data-grid/companies"
import { useEnrichment } from "@/catalog/data-grid/use-enrichment"

const ROWS = partlyFilled(makeCompanies(120), 1e9)

export default function DataGridPhone() {
  const grid = useEnrichment({ rows: ROWS, columns: COMPANY_COLUMNS, find: findAnswer })
  return <DataGrid {...grid} label="Prospects" title="Prospects" height={440} className="w-full max-w-[360px]" />
}
