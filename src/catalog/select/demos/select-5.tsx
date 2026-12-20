import { ArrowUpIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const models = [
  { value: "opus", label: "Opus 5.5" },
  { value: "sonnet", label: "Sonnet 5.5" },
  { value: "haiku", label: "Haiku 5.5" },
]

export default function SelectComposerModel() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-xl bg-card p-3 shadow-ring">
      <p className="px-1 text-prose text-muted-foreground">Summarize the attached PDF in five bullets</p>
      <div className="flex items-center justify-between">
        <Select items={models} defaultValue="sonnet">
          <SelectTrigger
            size="sm"
            aria-label="Model"
            className="rounded-full shadow-none hover:bg-wash data-popup-open:bg-wash-on"
          >
            <SparklesIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start" className="w-48">
            {models.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="icon" aria-label="Send">
          <ArrowUpIcon />
        </Button>
      </div>
    </div>
  )
}
