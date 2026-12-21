import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ScreenFrameProps = {
  title: string
  children: ReactNode
  className?: string
}

export function ScreenFrame({ title, children, className }: ScreenFrameProps) {
  return (
    <div role="region" aria-label={title} className={cn("rounded-xl bg-stage p-1.5 sm:p-2", className)}>
      <div className="relative size-full overflow-hidden rounded-lg bg-background shadow-ring">
        {children}
      </div>
    </div>
  )
}

// Catalog screen demos wrap themselves in a 640px framed box for the docs; inside a ScreenFrame they fill it instead.
export const FILL_DEMO =
  "size-full [&>div]:h-full! [&>div]:max-w-none! [&>div]:rounded-none! [&>div]:shadow-none!"
