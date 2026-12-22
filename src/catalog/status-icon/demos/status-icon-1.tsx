import { StatusIcon, STATUS_LABELS, type Status } from "@/components/ui/status-icon"

const RUN: { status: Status; step: string; progress?: number }[] = [
  { status: "done", step: "Read 214 support tickets" },
  { status: "warning", step: "Match tickets to accounts" },
  { status: "skipped", step: "Translate to English" },
  { status: "running", step: "Group tickets by cause", progress: 64 },
  { status: "waiting", step: "Post summary to #support" },
  { status: "queued", step: "File issues in the tracker" },
]

export default function StatusIconRun() {
  return (
    <ul aria-label="Ticket triage run" className="flex w-full max-w-[380px] flex-col rounded-lg bg-card p-2 shadow-ring">
      {RUN.map(({ status, step, progress }) => (
        <li key={step} className="flex h-10 items-center gap-2.5 px-2.5 text-ui font-medium">
          <StatusIcon aria-hidden status={status} progress={progress} />
          <span className="min-w-0 flex-1 truncate">{step}</span>
          <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{progress ? `${progress}%` : STATUS_LABELS[status]}</span>
        </li>
      ))}
    </ul>
  )
}
