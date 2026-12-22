import { Copy, RefreshCw, Share, ThumbsDown, ThumbsUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const actions = [
  { label: "Copy", Icon: Copy },
  { label: "Regenerate", Icon: RefreshCw },
  { label: "Good response", Icon: ThumbsUp },
  { label: "Bad response", Icon: ThumbsDown },
  { label: "Share", Icon: Share },
]

export default function IconographyRestHover() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-prose text-pretty">The fix is to debounce the resize handler so layout only recalculates once per frame.</p>
          <div className="-ml-1.5 flex gap-0.5">
            {actions.map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                className="focus-ring inline-flex size-7 items-center justify-center rounded-full text-ink-3 outline-none transition-[scale,color,background-color] duration-[160ms] ease-out-soft hover:bg-wash hover:text-foreground motion-safe:active:scale-[0.96] motion-reduce:transition-none"
              >
                <Icon size={14} strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-6">
          <span className="flex items-center gap-2 text-ink-3">
            <Copy size={16} strokeWidth={2} />
            <span className="font-mono text-caption">ink-3, rest</span>
          </span>
          <span className="flex items-center gap-2 text-foreground">
            <Copy size={16} strokeWidth={2} />
            <span className="font-mono text-caption">ink, hover</span>
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
