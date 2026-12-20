import type { TerminalLine } from "@/components/ai/terminal-block"

type DiffLine = { type: "context" | "added" | "removed"; text: string }
type FileDiff = { path: string; language: string; lines: DiffLine[] }

const ctx = (text: string): DiffLine => ({ type: "context", text })
const add = (text: string): DiffLine => ({ type: "added", text })
const del = (text: string): DiffLine => ({ type: "removed", text })

const DIFFS: FileDiff[] = [
  {
    path: "src/billing/format-date.ts",
    language: "ts",
    lines: [
      ctx("export function formatInvoiceDate(iso: string) {"),
      ctx("  const date = new Date(iso)"),
      del("  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`"),
      add('  return new Intl.DateTimeFormat("en-US", {'),
      add('    month: "short",'),
      add('    day: "numeric",'),
      add('    year: "numeric",'),
      add('    timeZone: "UTC",'),
      add("  }).format(date)"),
      ctx("}"),
    ],
  },
  {
    path: "src/billing/format-date.test.ts",
    language: "ts",
    lines: [
      ctx('describe("formatInvoiceDate", () => {'),
      ctx('  it("formats an ISO date", () => {'),
      ctx('    expect(formatInvoiceDate("2026-03-14T09:00:00Z")).toBe("Mar 14, 2026")'),
      ctx("  })"),
      add(""),
      add('  it("keeps the UTC day near midnight", () => {'),
      add('    expect(formatInvoiceDate("2026-03-31T23:30:00Z")).toBe("Mar 31, 2026")'),
      add("  })"),
      ctx("})"),
    ],
  },
]

type TreeNode = { name: string; children?: TreeNode[]; path?: string }

const TREE: TreeNode[] = [
  {
    name: "src",
    children: [
      {
        name: "billing",
        children: [
          { name: "format-date.ts", path: "src/billing/format-date.ts" },
          { name: "format-date.test.ts", path: "src/billing/format-date.test.ts" },
          { name: "totals.ts", path: "src/billing/totals.ts" },
          { name: "totals.test.ts", path: "src/billing/totals.test.ts" },
        ],
      },
      { name: "app", children: [{ name: "invoices", children: [{ name: "page.tsx", path: "src/app/invoices/page.tsx" }] }] },
    ],
  },
  { name: "package.json", path: "package.json" },
]

const TASKS = ["Read the failing test", "Find the timezone bug", "Patch formatInvoiceDate", "Run the billing tests"]

const TEST_COMMAND = "bun test src/billing"

const TEST_OUTPUT: TerminalLine[] = [
  { text: "bun test v1.3.8", tone: "muted" },
  "",
  "src/billing/format-date.test.ts:",
  "(pass) formatInvoiceDate > formats an ISO date [0.41ms]",
  "(pass) formatInvoiceDate > keeps the UTC day near midnight [0.12ms]",
  "",
  "src/billing/totals.test.ts:",
  "(pass) invoiceTotal > sums line items [0.20ms]",
  "(pass) invoiceTotal > applies the discount after tax [0.18ms]",
  "",
  " 12 pass",
  " 0 fail",
  " 31 expect() calls",
  { text: "Ran 12 tests across 3 files. [182.00ms]", tone: "muted" },
]

type CodeStep = (
  | { kind: "say"; text: string }
  | { kind: "tasks" }
  | { kind: "tool"; name: string; args: Record<string, unknown>; result: unknown; ms: number; edits?: string }
  | { kind: "approve"; command: string }
  | { kind: "terminal"; command: string; lines: TerminalLine[] }
) & { task?: number; when?: "approved" | "denied" }

const STEPS: CodeStep[] = [
  { kind: "say", text: "I'll read the failing test and the formatter it covers, then patch it and run the billing suite." },
  { kind: "tasks" },
  {
    kind: "tool",
    name: "Read file",
    args: { path: "src/billing/format-date.test.ts" },
    result: { lines: 18, failing: "formats an ISO date (CI only)" },
    ms: 900,
    task: 0,
  },
  {
    kind: "tool",
    name: "Read file",
    args: { path: "src/billing/format-date.ts" },
    result: { lines: 9, exports: ["formatInvoiceDate"] },
    ms: 800,
  },
  {
    kind: "say",
    text: "Found it. `formatInvoiceDate` reads the day with `getDate()`, which uses the machine's timezone. CI runs in UTC and your laptop does not, so invoices stamped near midnight land on different days.",
    task: 1,
  },
  {
    kind: "tool",
    name: "Edit file",
    args: { path: "src/billing/format-date.ts", added: 6, removed: 1 },
    result: { ok: true },
    ms: 1100,
    edits: "src/billing/format-date.ts",
  },
  {
    kind: "tool",
    name: "Edit file",
    args: { path: "src/billing/format-date.test.ts", added: 4, removed: 0 },
    result: { ok: true },
    ms: 900,
    edits: "src/billing/format-date.test.ts",
    task: 2,
  },
  { kind: "approve", command: TEST_COMMAND },
  { kind: "terminal", command: TEST_COMMAND, lines: TEST_OUTPUT, when: "approved", task: 3 },
  {
    kind: "say",
    text: "Fixed. The date is now formatted with `timeZone: \"UTC\"`, and a new test pins the midnight case. All **12 billing tests pass**. Review the diff, then open a pull request from the header.",
    when: "approved",
  },
  {
    kind: "say",
    text: "Skipped the test run. The patch and the new test are in the diff; run `bun test src/billing` yourself before you open a pull request.",
    when: "denied",
  },
]

const SUGGESTIONS = ["Fix the flaky invoice date test", "Why do billing tests fail in CI?", "Pin invoice dates to UTC"]

export { DIFFS, TREE, TASKS, STEPS, SUGGESTIONS, TEST_COMMAND }
export type { CodeStep, DiffLine, FileDiff, TreeNode }
