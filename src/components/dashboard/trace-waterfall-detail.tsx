import { CircleXIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatDuration } from "@/components/ai/tool-call"
import type { TraceSpan } from "@/components/dashboard/trace-waterfall"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })
const num = new Intl.NumberFormat("en-US")
const KIND_LABEL = { llm: "LLM call", tool: "Tool call", agent: "Sub-agent" } as const

function Block({ label, children }: { label: string; children: string }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h4 className="text-caption text-muted-foreground">{label}</h4>
      <pre className="max-h-40 overflow-auto rounded-sm bg-wash px-3 py-2 font-mono text-caption whitespace-pre-wrap">{children}</pre>
    </section>
  )
}

function TraceSpanDetail({ span }: { span: TraceSpan }) {
  const facts: [string, string][] = [
    ["Start", `+${formatDuration(span.start)}`],
    ["Duration", formatDuration(span.duration)],
    ["Cost", span.cost === undefined ? "None" : usd.format(span.cost)],
  ]
  if (span.tokens !== undefined) facts.push(["Tokens", num.format(span.tokens)])
  return (
    <div className="flex min-w-0 flex-col gap-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="min-w-0 truncate text-label font-medium">{span.name}</h3>
        <Badge variant={span.error ? "destructive" : "secondary"}>{span.error ? "Error" : KIND_LABEL[span.kind]}</Badge>
      </div>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md bg-wash text-caption">
        {facts.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 bg-card px-3 py-2 last:odd:col-span-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {span.input && <Block label="Input">{span.input}</Block>}
      {span.output && <Block label="Output">{span.output}</Block>}
      {span.error && (
        <section className="flex flex-col gap-1.5">
          <h4 className="text-caption text-muted-foreground">Error</h4>
          <p className="flex gap-2 rounded-sm bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] px-3 py-2 text-caption">
            <CircleXIcon aria-hidden className="mt-px size-3.5 shrink-0 text-destructive" />
            {span.error}
          </p>
        </section>
      )}
    </div>
  )
}

export { TraceSpanDetail }
