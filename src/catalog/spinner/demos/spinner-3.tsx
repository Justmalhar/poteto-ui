import { Spinner } from "@/components/ui/spinner"

export default function SpinnerColors() {
  return (
    <div className="flex items-center gap-4">
      <Spinner className="text-ink-3" />
      <Spinner className="text-destructive" />
      <span className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-label font-medium text-primary-foreground">
        <Spinner className="[&>circle:first-child]:stroke-ink-76" />
        Connecting
      </span>
    </div>
  )
}
