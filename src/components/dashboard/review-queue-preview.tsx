import { FileCodeIcon, SendIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ReviewPreview } from "@/components/dashboard/review-queue"

function ReviewQueuePreview({ preview }: { preview: ReviewPreview }) {
  if (preview.type === "message")
    return (
      <div className="flex flex-col gap-2 rounded-md bg-wash-faint p-3">
        <p className="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
          <SendIcon aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">To {preview.to}</span>
        </p>
        <p className="text-prose wrap-break-word">{preview.text}</p>
      </div>
    )
  return (
    <div className="overflow-hidden rounded-md bg-wash-faint">
      <p className="flex min-w-0 items-center gap-1.5 px-3 pt-2.5 pb-2 text-caption text-muted-foreground">
        <FileCodeIcon aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate font-mono">{preview.file}</span>
      </p>
      <pre className="overflow-x-auto pb-2 font-mono text-caption">
        {preview.lines.map((line, i) => {
          const sign = line[0]
          return (
            <div
              key={i}
              className={cn(
                "w-max min-w-full px-3 py-px",
                sign === "+" && "bg-[color-mix(in_srgb,var(--pt-ok)_14%,var(--card))]",
                sign === "-" && "bg-[color-mix(in_srgb,var(--destructive)_12%,var(--card))]"
              )}
            >
              <span aria-hidden className="inline-block w-4 text-muted-foreground select-none">
                {sign === "+" || sign === "-" ? sign : ""}
              </span>
              <span className="sr-only">{sign === "+" ? "Added: " : sign === "-" ? "Removed: " : ""}</span>
              {line.slice(1)}
            </div>
          )
        })}
      </pre>
    </div>
  )
}

export { ReviewQueuePreview }
