import * as React from "react"
import { cn } from "@/lib/utils"

type DashboardPanelProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** Controls on the title row, such as a range toggle or a menu. */
  action?: React.ReactNode
}

// The slab every dashboard block sits on. Slabs go on bg-stage; wash controls go inside them.
function DashboardPanel({ title, description, action, className, children, ...props }: DashboardPanelProps) {
  const id = React.useId()
  return (
    <section
      data-slot="dashboard-panel"
      aria-labelledby={id}
      className={cn("@container/panel flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 @md:p-5", className)}
      {...props}
    >
      <div className={cn("flex min-h-7 justify-between gap-3", description ? "items-start" : "items-center")}>
        <div className="min-w-0">
          <h2 id={id} className="truncate text-label font-medium">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-caption text-pretty text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
      </div>
      {children}
    </section>
  )
}

export { DashboardPanel }
export type { DashboardPanelProps }
