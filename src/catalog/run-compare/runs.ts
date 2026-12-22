import type { CompareRun, CompareStep, CompareStepStatus } from "@/components/dashboard/run-compare"

// US dollars per million tokens, read and written.
const PRICE = { "Mini 4": [0.6, 2.4], "Standard 4": [3, 15] } as const
type Model = keyof typeof PRICE

type Row = [name: string, input: string, output: string, duration: number, read: number, written: number, status?: CompareStepStatus]

export function run(label: string, model: Model, status: CompareRun["status"], outcome: string, rows: Row[]): CompareRun {
  const [read, written] = PRICE[model]
  const steps: CompareStep[] = rows.map(([name, input, output, duration, tokensIn, tokensOut, stepStatus], i) => ({
    id: `${label}-${i}`,
    name,
    input,
    output,
    duration,
    status: stepStatus,
    tokens: tokensIn + tokensOut,
    cost: (tokensIn * read + tokensOut * written) / 1_000_000,
  }))
  return { id: label, label, model, status, outcome, steps }
}

const START: Row[] = [
  ["read_ticket", "FIN-218", "Invoice export must use API v2 before 1 May.", 1.2, 1_800, 60],
  ["search_code", "exportInvoices", "src/billing/export.ts, src/billing/export.test.ts", 0.9, 2_600, 70],
  ["read_file", "src/billing/export.ts", "142 lines", 0.6, 4_900, 80],
]

export const RUN_12 = run("Run 12", "Mini 4", "failed", "Stopped after two failed test runs. The export still returns the old page format.", [
  ...START,
  ["edit_file", 'get("/v2/invoices", { page })', "1 line changed", 3.1, 5_600, 240],
  ["run_tests", "billing", "2 failed: expected 340 rows, received 100", 18.4, 6_100, 90, "failed"],
  ["edit_file", 'get("/v2/invoices", { page, size: 500 })', "1 line changed", 3.4, 6_900, 260],
  ["run_tests", "billing", "2 failed: size is not a known option", 18.1, 7_400, 110, "failed"],
])

export const RUN_13 = run("Run 13", "Standard 4", "succeeded", "Opened pull request 318. All 24 billing tests pass and the export returns 340 rows.", [
  ...START,
  ["read_docs", "Invoices API v2, paging", "Pages are gone. Follow next_cursor until it is empty.", 2.2, 9_800, 120],
  ["edit_file", 'get("/v2/invoices", { cursor })', "9 lines changed", 6.8, 10_900, 610],
  ["run_tests", "billing", "24 passed", 18.6, 11_700, 90],
  ["open_pull_request", "Move invoice export to API v2", "Pull request 318", 2.4, 12_300, 340],
])

export const RUN_14 = run("Run 14", "Standard 4", "succeeded", "Opened pull request 321. The 6 export tests pass. The other 18 billing tests were not run.", [
  ...START,
  ["read_docs", "Invoices API v2, paging", "Pages are gone. Follow next_cursor until it is empty.", 2.1, 9_800, 130],
  ["edit_file", 'get("/v2/invoices", { cursor })', "11 lines changed", 6.1, 10_900, 640],
  ["run_tests", "billing/export", "6 passed", 5.2, 11_800, 90],
  ["open_pull_request", "Move invoice export to API v2", "Pull request 321", 2.2, 12_400, 330],
])

export const RUN_15 = run("Run 15", "Mini 4", "failed", "Asked to close the ticket as a duplicate. Nothing in the code changed.", [
  ["search_tickets", "invoice export", "FIN-218, FIN-107", 1.4, 2_100, 80],
  ["read_ticket_history", "FIN-107", "Closed in 2024", 0.8, 3_000, 60],
  ["close_ticket", "FIN-218, duplicate of FIN-107", "Not allowed: only the owner can close FIN-218", 0.7, 3_400, 90, "failed"],
])
