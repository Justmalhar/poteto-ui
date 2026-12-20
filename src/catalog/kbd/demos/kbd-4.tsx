import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function KbdComposerHint() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex h-14 items-center rounded-xl bg-card px-4 text-title text-muted-foreground shadow-ring">
        Ask anything
      </div>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-caption text-muted-foreground">
        <span className="flex items-center gap-1"><Kbd>Enter</Kbd> to send</span>
        <span className="flex items-center gap-1">
          <KbdGroup><Kbd>Shift</Kbd><Kbd>Enter</Kbd></KbdGroup> new line
        </span>
        <span className="flex items-center gap-1"><Kbd>↑</Kbd> edit last</span>
      </p>
    </div>
  )
}
