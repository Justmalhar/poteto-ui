import { DiffStat, FileDiffView, type FileDiff } from "@/components/ai/code-diff"

const FILES: FileDiff[] = [
  {
    path: "src/components/checkout/summary.tsx",
    lines: [
      { type: "context", text: "<Row label=\"Subtotal\" value={subtotal} />" },
      { type: "added", text: "<Row label=\"Tax\" value={tax} />" },
      { type: "context", text: "<Row label=\"Total\" value={total} />" },
    ],
  },
  {
    path: "src/lib/tax.ts",
    lines: [
      { type: "added", text: "export const taxFor = (amount: number, rate: number) =>" },
      { type: "added", text: "  Math.round(amount * rate * 100) / 100" },
    ],
  },
  {
    path: "src/lib/legacy-tax.ts",
    lines: [
      { type: "removed", text: "export const TAX = 0.2" },
      { type: "removed", text: "export const withTax = (n: number) => n * (1 + TAX)" },
    ],
  },
]

export default function CodeDiffFiles() {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-2 rounded-lg bg-card p-3">
      <div className="flex items-center justify-between px-1 pb-1">
        <p className="text-label font-medium text-foreground">3 files changed</p>
        <DiffStat added={4} removed={2} />
      </div>
      {FILES.map((file, i) => (
        <FileDiffView key={file.path} diff={file} defaultOpen={i === 0} />
      ))}
    </div>
  )
}
