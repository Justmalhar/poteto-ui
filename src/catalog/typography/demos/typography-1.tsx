import { Card, CardContent } from "@/components/ui/card"

const steps = [
  { token: "text-meta", spec: "11 / 14", weight: 500, tracking: "0", className: "text-meta font-medium", sample: "86% used" },
  { token: "text-caption", spec: "12 / 16", weight: 500, tracking: "0", className: "text-caption font-medium", sample: "claude-opus-5-6, 2 min ago" },
  { token: "text-ui", spec: "13 / 17", weight: 500, tracking: "0", className: "text-ui font-medium", sample: "Summarize this thread" },
  { token: "text-label", spec: "14 / 18", weight: 500, tracking: "-0.01em", className: "text-label font-medium", sample: "Regenerate response" },
  { token: "text-prose", spec: "15 / 24", weight: 400, tracking: "0", className: "text-prose font-normal", sample: "Here is a short plan for the migration." },
  { token: "text-title", spec: "16 / 20", weight: 500, tracking: "-0.01em", className: "text-title font-medium", sample: "Research assistant" },
  { token: "text-heading", spec: "20 / 26", weight: 500, tracking: "-0.02em", className: "text-heading font-medium", sample: "Context window" },
  { token: "text-figure", spec: "30 / 32", weight: 500, tracking: "0", className: "text-figure font-medium", sample: "128,400" },
  { token: "text-display", spec: "52 / 56", weight: 600, tracking: "-0.012em", className: "font-display text-display font-semibold", sample: "Good morning" },
]

export default function TypographyScale() {
  return (
    <Card className="w-full max-w-3xl">
      <CardContent className="@container flex flex-col">
        {steps.map((step) => (
          <div key={step.token} className="flex flex-col gap-1.5 border-b border-border py-3 first:pt-0 last:border-0 last:pb-0 @xl:flex-row @xl:items-baseline @xl:gap-6">
            <div className="flex shrink-0 flex-wrap gap-x-3 font-mono text-caption whitespace-nowrap text-muted-foreground @xl:grid @xl:w-72 @xl:grid-cols-[6.5rem_3.5rem_1.75rem_auto]">
              <span className="text-foreground">{step.token}</span>
              <span>{step.spec}</span>
              <span>{step.weight}</span>
              <span>{step.tracking}</span>
            </div>
            <span className={`min-w-0 text-pretty break-words ${step.className}`}>{step.sample}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
