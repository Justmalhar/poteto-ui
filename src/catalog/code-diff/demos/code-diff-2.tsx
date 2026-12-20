import { FileDiffView, type FileDiff } from "@/components/ai/code-diff"

const DIFF: FileDiff = {
  path: "src/billing/format-date.ts",
  lines: [
    { type: "context", text: "export function formatInvoiceDate(iso: string) {" },
    { type: "context", text: "  const date = new Date(iso)" },
    { type: "removed", text: "  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`" },
    { type: "added", text: '  return new Intl.DateTimeFormat("en-US", {' },
    { type: "added", text: '    month: "short", day: "numeric", year: "numeric",' },
    { type: "added", text: '    timeZone: "UTC",' },
    { type: "added", text: "  }).format(date)" },
    { type: "context", text: "}" },
  ],
}

export default function CodeDiffSplit() {
  return (
    <div className="w-full max-w-[1000px] rounded-lg bg-card p-3">
      <FileDiffView diff={DIFF} split />
    </div>
  )
}
