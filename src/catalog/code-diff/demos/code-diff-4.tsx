import { FileDiffView, type DiffLine } from "@/components/ai/code-diff"

// The added line reads like a check for admins. The marks show that the check sits inside the string.
const LINES: DiffLine[] = [
  { type: "context", text: "export function canRefund(level: string) {" },
  { type: "removed", text: '  if (level !== "admin") return false' },
  { type: "added", text: '  if (level === "user\u202e \u2066// admins only\u2069 \u2066") return false' },
  { type: "context", text: "  return true" },
  { type: "context", text: "}" },
]

export default function CodeDiffHidden() {
  return <FileDiffView className="max-w-[600px]" diff={{ path: "src/access.ts", lines: LINES }} />
}
