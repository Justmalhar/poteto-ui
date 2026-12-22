import type { CSSProperties } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const steps = [
  { name: "wash-faint", mix: "4%", className: "bg-wash-faint" },
  { name: "wash", mix: "6%", className: "bg-wash" },
  { name: "track", mix: "8%", className: "bg-track" },
  { name: "wash-firm", mix: "10%", className: "bg-wash-firm" },
  { name: "wash-on", mix: "12%", className: "bg-wash-on" },
]

function Slab({ title, note, style }: { title: string; note: string; style?: CSSProperties }) {
  return (
    <Card style={style} className="flex-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{note}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1.5">
        {steps.map((step) => (
          <span key={step.name} className={`inline-flex h-8 items-center rounded-full px-3 text-ui font-medium whitespace-nowrap ${step.className}`}>
            {step.name} <span className="ml-1.5 font-mono text-caption text-muted-foreground">{step.mix}</span>
          </span>
        ))}
      </CardContent>
    </Card>
  )
}

export default function ColorInkModel() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="flex flex-col gap-3 @xl:flex-row">
        <Slab title="Card slab" note="color-mix(ink 6%, var(--card))" />
        <Slab
          title="Stage slab"
          note="Same classes, --card set to the stage grey"
          style={{ "--card": "var(--pt-stage)" } as CSSProperties}
        />
      </div>
    </div>
  )
}
