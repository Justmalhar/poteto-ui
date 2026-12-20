import { Spinner } from "@/components/ui/spinner"

export default function SpinnerToolStatus() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="text-prose text-foreground">Find me three recent benchmarks for vector databases.</p>
      <div className="flex items-center gap-2" aria-live="polite">
        <Spinner className="text-ink-3" />
        <span className="text-shimmer text-ui font-medium">Searching the web</span>
        <span className="truncate text-caption text-muted-foreground">vector db benchmark 2026</span>
      </div>
    </div>
  )
}
