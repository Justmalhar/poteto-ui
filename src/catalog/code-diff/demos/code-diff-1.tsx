import { FileDiffView, type FileDiff } from "@/components/ai/code-diff"

const DIFF: FileDiff = {
  path: "src/api/rate-limit.ts",
  lines: [
    { type: "context", text: "export function rateLimit(key: string) {" },
    { type: "removed", text: "  const limit = 100" },
    { type: "added", text: "  const limit = Number(process.env.RATE_LIMIT ?? 100)" },
    { type: "added", text: "  const windowMs = 60_000" },
    { type: "context", text: "  const hits = store.increment(key)" },
    { type: "removed", text: "  return hits <= limit" },
    { type: "added", text: "  store.expire(key, windowMs)" },
    { type: "added", text: "  return { ok: hits <= limit, remaining: Math.max(0, limit - hits) }" },
    { type: "context", text: "}" },
  ],
}

export default function CodeDiffUnified() {
  return (
    <div className="w-full max-w-[560px] rounded-lg bg-card p-3">
      <FileDiffView diff={DIFF} oldStart={12} newStart={12} />
    </div>
  )
}
