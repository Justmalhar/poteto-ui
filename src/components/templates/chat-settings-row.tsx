import * as React from "react"
import { cn } from "@/lib/utils"

/** One setting: label and description on the left, its control on the right, stacked when the column is narrow. */
function SettingRow({
  label,
  description,
  htmlFor,
  stack = false,
  inline = false,
  children,
  className,
}: {
  label: React.ReactNode
  description?: React.ReactNode
  htmlFor?: string
  /** Puts the control under the label at every width, for textareas and lists. */
  stack?: boolean
  /** Keeps a small control, like a switch, beside the label at every width. */
  inline?: boolean
  children: React.ReactNode
  className?: string
}) {
  const Title = htmlFor ? "label" : "span"
  return (
    <div
      className={cn(
        "flex flex-col gap-3 py-4",
        inline ? "flex-row items-center justify-between gap-6" : !stack && "@md:flex-row @md:items-center @md:justify-between @md:gap-6",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <Title htmlFor={htmlFor} className="text-label font-medium text-foreground">
          {label}
        </Title>
        {description && <p className="text-ui text-muted-foreground">{description}</p>}
      </div>
      <div className={cn("flex shrink-0 items-center gap-2", stack && "w-full")}>{children}</div>
    </div>
  )
}

function SettingGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      {title && <h3 className="pt-4 text-ui font-medium text-muted-foreground">{title}</h3>}
      <div className="flex flex-col divide-y divide-border">{children}</div>
    </div>
  )
}

export { SettingGroup, SettingRow }
