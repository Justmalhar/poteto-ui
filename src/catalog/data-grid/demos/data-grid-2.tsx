"use client"

import { DataGrid, type AgentCell, type GridRow } from "@/components/dashboard/data-grid"
import { COMPANY_COLUMNS, findAnswer, makeCompanies } from "@/catalog/data-grid/companies"
import { useEnrichment } from "@/catalog/data-grid/use-enrichment"

const SIZES: AgentCell[] = [
  { status: "filled", value: 210, reason: "Stated on the company's own page.", sources: [{ title: "Careers", url: "https://halden-robotics.example/careers", quote: "Join a team of 210" }] },
  {
    status: "unsure",
    value: 85,
    reason: "Two pages disagree. The careers page is newer, so its number is used.",
    sources: [
      { title: "Careers", url: "https://quillmoor-paper.example/careers", quote: "Join a team of 85" },
      { title: "About us", url: "https://quillmoor-paper.example/about", quote: "Our 60 people work from one mill" },
    ],
  },
  { status: "not-found", reason: "The site lists no team size, and the company has no careers page.", sources: [{ title: "About us", url: "https://osterly-foods.example/about" }] },
  { status: "failed", error: "tidewrack-energy.example did not answer after three tries." },
  { status: "edited", value: 48, was: { status: "unsure", value: 480, reason: "Read from a scanned annual report." } },
  { status: "working", note: "Reading their site" },
  { status: "waiting" },
  { status: "empty" },
]
const COLUMNS = COMPANY_COLUMNS.filter((column) => ["name", "size", "industry", "added"].includes(column.id)).map((column) => (column.id === "size" ? { ...column, width: 150 } : column))
const ROWS: GridRow[] = makeCompanies(SIZES.length).map((row, i) => ({ ...row, answers: { size: SIZES[i] } }))

export default function DataGridStates() {
  const grid = useEnrichment({ rows: ROWS, columns: COLUMNS, find: findAnswer })
  return <DataGrid {...grid} label="Team sizes" title="Check the answers" description="Open a cell to see where its value comes from" className="w-full max-w-[720px]" />
}
