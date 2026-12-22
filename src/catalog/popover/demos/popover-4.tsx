import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

const kinds = [
  { label: "Chat messages", tokens: 61200, color: "var(--chart-1)" },
  { label: "Files", tokens: 38400, color: "var(--chart-2)" },
  { label: "Tool results", tokens: 22100, color: "var(--chart-3)" },
  { label: "System prompt", tokens: 4300, color: "var(--chart-4)" },
]
const WINDOW = 200000
const used = kinds.reduce((sum, k) => sum + k.tokens, 0)

export default function PopoverContextUsage() {
  return (
    <div className="flex w-full max-w-md items-center justify-between rounded-xl bg-card p-2 pl-4 shadow-ring">
      <span className="text-prose text-muted-foreground">Reply to the team</span>
      <Popover>
        <PopoverTrigger
          className="press flex h-8 items-center gap-2 rounded-full px-3 text-caption font-medium tabular-nums outline-none hover:bg-wash focus-visible:shadow-focus"
        >
          <span className="relative size-3.5 rounded-full bg-track">
            <span
              className="absolute inset-0 rounded-full"
              style={{ background: `conic-gradient(var(--foreground) ${(used / WINDOW) * 360}deg, transparent 0)` }}
            />
          </span>
          <span className="sr-only">Context usage </span>
          {Math.round((used / WINDOW) * 100)}%
        </PopoverTrigger>
        <PopoverContent side="top" align="end" className="w-72">
          <PopoverHeader>
            <PopoverTitle>Context window</PopoverTitle>
            <PopoverDescription>
              {used.toLocaleString("en-US")} of {WINDOW.toLocaleString("en-US")} tokens
            </PopoverDescription>
          </PopoverHeader>
          <div className="h-2 rounded-full bg-track">
            <div className="flex h-full gap-0.5 overflow-hidden rounded-full" style={{ width: `${(used / WINDOW) * 100}%` }}>
              {kinds.map((k) => (
                <span key={k.label} className="basis-0" style={{ flexGrow: k.tokens, background: k.color }} />
              ))}
            </div>
          </div>
          <ul className="flex flex-col gap-1.5">
            {kinds.map((k) => (
              <li key={k.label} className="flex items-center gap-2 text-caption">
                <span className="size-2 rounded-dot" style={{ background: k.color }} />
                <span className="flex-1 text-muted-foreground">{k.label}</span>
                <span className="tabular-nums">{k.tokens.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
