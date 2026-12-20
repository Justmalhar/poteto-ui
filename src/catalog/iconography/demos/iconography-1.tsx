import { ArrowUp, Copy, Mic, Paperclip, RefreshCw } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const icons = [Copy, RefreshCw, Paperclip, Mic, ArrowUp]

const sizes = [
  { px: 14, use: "Inside 28px pills" },
  { px: 16, use: "Default in controls" },
  { px: 18, use: "Composer toolbar" },
  { px: 20, use: "Standalone" },
]

export default function IconographySizes() {
  return (
    <Card className="w-full max-w-lg">
      <CardContent className="@container flex flex-col gap-4">
        {sizes.map((size) => (
          <div key={size.px} className="flex flex-col gap-2 @sm:flex-row @sm:items-center @sm:gap-4">
            <div className="flex shrink-0 flex-col @sm:w-36">
              <span className="font-mono text-caption whitespace-nowrap">{size.px}px</span>
              <span className="text-caption text-muted-foreground">{size.use}</span>
            </div>
            <div className="flex items-center gap-4 text-ink-3">
              {icons.map((Icon, index) => (
                <Icon key={index} size={size.px} strokeWidth={2} />
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
