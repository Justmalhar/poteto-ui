import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const states = [
  { Icon: CircleCheck, className: "text-ok", label: "Tool call finished", token: "--pt-ok" },
  { Icon: CircleAlert, className: "text-destructive", label: "Request failed, retry in 30s", token: "--destructive" },
  { Icon: TriangleAlert, className: "text-warn", label: "Context window 92% full", token: "--pt-warn" },
  { Icon: Info, className: "text-muted-foreground", label: "Using cached search results", token: "--muted-foreground" },
]

export default function IconographyStatus() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="@container flex flex-col gap-3">
        {states.map(({ Icon, className, label, token }) => (
          <div key={token} className="flex items-start gap-2.5">
            <Icon size={16} strokeWidth={2} className={`mt-px shrink-0 ${className}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 @sm:flex-row @sm:items-baseline @sm:gap-3">
              <span className="min-w-0 flex-1 text-ui font-medium">{label}</span>
              <span className="font-mono text-caption whitespace-nowrap text-muted-foreground">{token}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
