import { Separator } from "@/components/ui/separator"

export default function SeparatorThread() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <p className="text-prose text-muted-foreground">Sure, I will check the logs tomorrow morning.</p>
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-caption text-muted-foreground">Today</span>
        <Separator className="flex-1" />
      </div>
      <p className="text-prose text-foreground">The overnight run finished. Two jobs failed with a timeout.</p>
    </div>
  )
}
