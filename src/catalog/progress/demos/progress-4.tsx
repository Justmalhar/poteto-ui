import { FileTextIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export default function ProgressAttachment() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-xl bg-card p-2 shadow-ring">
      <div className="flex w-64 items-center gap-2.5 rounded-md bg-wash p-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-card text-ink-3">
          <FileTextIcon className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="truncate text-ui font-medium">annual-report-2026.pdf</span>
          <Progress value={46} className="*:data-[slot=progress-track]:bg-rule" aria-label="Uploading annual-report-2026.pdf" />
        </div>
        <Button variant="ghost" size="icon-xs" className="text-ink-3 hover:text-foreground" aria-label="Cancel upload"><XIcon /></Button>
      </div>
      <p className="px-2 pb-1 text-title text-muted-foreground">Summarize the risks section</p>
    </div>
  )
}
