import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ScreenFrameProps = {
  title: ReactNode
  children: ReactNode
  className?: string
  toolbar?: ReactNode
}

// A window for a full-screen demo: a stage bezel around a background slab with a 40px title bar.
// The bezel is 8px, so its 36px radius is the inner rounded-xl (28) plus the padding (DESIGN.md 4.3).
export function ScreenFrame({ title, children, className, toolbar }: ScreenFrameProps) {
  return (
    <div className={cn("rounded-[36px] bg-stage p-2", className)}>
      <div className="flex size-full flex-col overflow-hidden rounded-xl bg-background shadow-ring">
        <div className="relative flex h-10 shrink-0 items-center gap-3 px-4 shadow-[0_1px_0_var(--border)]">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-rule" />
            <span className="size-2.5 rounded-full bg-rule" />
            <span className="size-2.5 rounded-full bg-rule" />
          </span>
          <span className="absolute inset-x-24 truncate text-center text-caption font-medium text-muted-foreground">{title}</span>
          {toolbar && <div className="ml-auto flex items-center">{toolbar}</div>}
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

// Catalog screen demos wrap themselves in a 640px framed box for the docs; inside a ScreenFrame they fill it instead.
export const FILL_DEMO =
  "size-full [&>div]:h-full! [&>div]:max-w-none! [&>div]:rounded-none! [&>div]:shadow-none!"
