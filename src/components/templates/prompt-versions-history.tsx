"use client"

import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { isRegression, type ManagedPrompt } from "@/components/templates/prompt-versions-data"

const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })

type PromptVersionsHistoryProps = {
  prompt: ManagedPrompt
  productionId: string
  selectedId: string
  onSelect: (id: string) => void
  className?: string
}

function PromptVersionsHistory({ prompt, productionId, selectedId, onSelect, className }: PromptVersionsHistoryProps) {
  const listRef = React.useRef<HTMLOListElement>(null)
  const newest = [...prompt.versions].reverse()
  const latestId = newest[0]?.id

  // Up and Down move through versions, like a commit list.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const items = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-version]") ?? [])
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    event.preventDefault()
    items[(at + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus()
  }

  return (
    <nav aria-label="Version history" className={cn("flex min-h-0 flex-col gap-2", className)}>
      <h2 className="px-2 text-caption font-medium text-muted-foreground">
        {prompt.versions.length} versions
      </h2>
      <ol ref={listRef} onKeyDown={onKeyDown} className="relative flex flex-col gap-0.5">
        {newest.map((v, i) => {
          const active = v.id === selectedId
          const regression = isRegression(prompt, v)
          return (
            <li key={v.id} className="relative">
              {i < newest.length - 1 && <span aria-hidden className="absolute top-10 bottom-[-6px] left-[23.5px] w-px bg-rule" />}
              <button
                type="button"
                data-version
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(v.id)}
                className="press focus-ring group/version relative flex w-full min-w-0 items-start gap-2.5 rounded-sm px-2 py-2 text-left outline-none transition-colors duration-[160ms] hover:bg-wash-faint aria-[current=true]:bg-card aria-[current=true]:shadow-ring motion-reduce:transition-none"
              >
                <Avatar className="relative size-8 shrink-0 bg-background">
                  <AvatarFallback className="text-meta">{v.author.initials}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="text-ui font-medium text-foreground tabular-nums">v{v.n}</span>
                    {v.id === productionId && <Badge variant="ok">Production</Badge>}
                    {v.id === latestId && v.id !== productionId && <Badge variant="wash">Latest</Badge>}
                    <span className={cn("ms-auto flex items-center gap-1 text-caption tabular-nums", regression ? "text-destructive-ink" : "text-muted-foreground")}>
                      {regression && <TriangleAlertIcon aria-hidden className="size-3.5" />}
                      {pct.format(v.eval.score)}
                      {regression && <span className="sr-only">, a regression</span>}
                    </span>
                  </span>
                  <span className="truncate text-ui text-foreground">{v.message}</span>
                  <span className="flex min-w-0 gap-2 text-caption text-muted-foreground">
                    <span className="truncate">{v.author.name}</span>
                    <span className="shrink-0">{v.date}</span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { PromptVersionsHistory }
