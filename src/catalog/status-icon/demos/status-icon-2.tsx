import { StatusIcon, STATUS_LABELS, type Status } from "@/components/ui/status-icon"

export default function StatusIconStates() {
  return (
    <ul className="grid w-full max-w-[480px] grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-x-2 gap-y-6">
      {(Object.keys(STATUS_LABELS) as Status[]).map((status) => (
        <li key={status} className="flex flex-col items-center gap-2 text-center text-caption text-muted-foreground">
          <StatusIcon aria-hidden status={status} className="size-6" />
          {STATUS_LABELS[status]}
        </li>
      ))}
    </ul>
  )
}
