import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const ladder = [
  { name: "wash-faint", mix: 4, use: "Quiet undo", className: "bg-wash-faint" },
  { name: "wash", mix: 6, use: "Chips, user bubble", className: "bg-wash" },
  { name: "track", mix: 8, use: "Empty tracks", className: "bg-track" },
  { name: "wash-firm", mix: 10, use: "Hover", className: "bg-wash-firm" },
  { name: "wash-on", mix: 12, use: "Pressed, selected", className: "bg-wash-on" },
  { name: "rule", mix: 16, use: "Strong dividers", className: "bg-rule" },
  { name: "ink-36", mix: 36, use: "Mono series 4", className: "bg-ink-36" },
  { name: "ink-52", mix: 52, use: "Large meta only", className: "bg-ink-52" },
  { name: "ink-64", mix: 64, use: "Quiet label", className: "bg-ink-64" },
  { name: "ink-76", mix: 76, use: "Mono series 2", className: "bg-ink-76" },
]

export default function ColorWashLadder() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>The wash ladder</CardTitle>
        <CardDescription>The only greys a component may use, as ink into slab.</CardDescription>
      </CardHeader>
      <CardContent className="@container flex flex-col gap-3">
        <div className="flex h-14 overflow-hidden rounded-sm">
          {ladder.map((step) => (
            <div key={step.name} className={`flex-1 ${step.className}`} title={`${step.name} ${step.mix}%`} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 @xl:grid-cols-5">
          {ladder.map((step) => (
            <div key={step.name} className="flex min-w-0 flex-col">
              <span className="font-mono text-caption whitespace-nowrap">{step.name}</span>
              <span className="text-caption text-muted-foreground">
                {step.mix}%, {step.use}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
