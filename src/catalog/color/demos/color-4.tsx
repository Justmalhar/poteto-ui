import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const series = [
  { kind: "Chat messages", share: 38, hue: "var(--chart-1)", ink: 100 },
  { kind: "Files", share: 24, hue: "var(--chart-2)", ink: 76 },
  { kind: "Tool calls", share: 18, hue: "var(--chart-3)", ink: 54 },
  { kind: "System prompt", share: 12, hue: "var(--chart-4)", ink: 36 },
  { kind: "Memory", share: 8, hue: "var(--chart-5)", ink: 22 },
]

const status = [
  { name: "Success", token: "--pt-ok" },
  { name: "Error", token: "--destructive" },
  { name: "Warning", token: "--pt-warn" },
  { name: "Info", token: "--muted-foreground" },
]

function Palette({ title, mono }: { title: string; mono?: boolean }) {
  return (
    <Card size="sm" className="flex-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex h-3 gap-0.5">
          {series.map((item) => (
            <div
              key={item.kind}
              className="rounded-xs first:rounded-l-full last:rounded-r-full"
              style={{
                width: `${item.share}%`,
                background: mono ? `color-mix(in srgb, var(--foreground) ${item.ink}%, var(--card))` : item.hue,
              }}
            />
          ))}
        </div>
        <ul className="flex flex-col gap-1.5">
          {series.map((item, index) => (
            <li key={item.kind} className="flex items-center gap-2 text-ui">
              <span
                className="size-2.5 rounded-dot"
                style={{ background: mono ? `color-mix(in srgb, var(--foreground) ${item.ink}%, var(--card))` : item.hue }}
              />
              <span className="flex-1 truncate">{item.kind}</span>
              <span className="font-mono text-caption whitespace-nowrap text-muted-foreground">
                {mono ? `ink ${item.ink}%` : `chart-${index + 1}`}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function ColorDataPalette() {
  return (
    <div className="@container flex w-full max-w-2xl flex-col gap-3">
      <div className="flex flex-col gap-3 @xl:flex-row">
        <Palette title="Hue" />
        <Palette title="Mono" mono />
      </div>
      <Card size="sm">
        <CardContent className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
          {status.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span className="size-3 shrink-0 rounded-full" style={{ background: `var(${item.token})` }} />
              <span className="flex min-w-0 flex-col">
                <span className="text-ui font-medium">{item.name}</span>
                <span className="font-mono text-caption whitespace-nowrap text-muted-foreground">{item.token}</span>
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
