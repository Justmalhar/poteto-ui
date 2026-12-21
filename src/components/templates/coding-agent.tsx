"use client"

import * as React from "react"
import { GitBranchIcon, GitPullRequestIcon, PanelRightIcon, SquarePenIcon, SquareTerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import type { Suggestion } from "@/components/ai/suggestions"
import { DIFFS, SUGGESTIONS } from "@/components/templates/coding-agent-data"
import { CodingAgentPanel, DiffStat } from "@/components/templates/coding-agent-panel"
import { useCodingSession } from "@/components/templates/coding-agent-run"
import { SessionTurns } from "@/components/templates/coding-agent-session"

type CodingAgentProps = React.ComponentProps<"div"> & {
  branch?: string
  baseBranch?: string
  suggestions?: Suggestion[]
}

function CodingAgent({ branch = "fix/invoice-timezone", baseBranch = "main", suggestions = SUGGESTIONS, className, ...props }: CodingAgentProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [panelOpen, setPanelOpen] = React.useState(false)
  const run = useCodingSession()
  const empty = !run.session
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const start = (task: string) => {
    setSent(true)
    run.start(task)
  }
  const diffs = DIFFS.filter((diff) => run.changed.includes(diff.path))
  const added = diffs.reduce((sum, diff) => sum + diff.lines.filter((line) => line.type === "added").length, 0)
  const removed = diffs.reduce((sum, diff) => sum + diff.lines.filter((line) => line.type === "removed").length, 0)

  const createPr = () =>
    toasts.add({
      title: "Pull request #482 opened",
      description: `${branch} into ${baseBranch} with ${diffs.length} changed files.`,
      type: "success",
    })

  const composer = (
    <Composer
      status={run.busy ? "streaming" : "idle"}
      onSubmit={start}
      autoFocus={sent}
      onStop={run.stop}
      placeholder={empty ? "Describe a bug or a change" : run.busy ? "The agent is working" : "Ask for a follow-up change"}
    />
  )

  return (
    <div ref={rootRef} data-slot="coding-agent" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <header className="flex h-12 shrink-0 items-center gap-2 px-3 shadow-[inset_0_-1px_0_var(--border)]">
          <span className="inline-flex h-7 min-w-0 items-center gap-1.5 rounded-full bg-wash px-2.5 font-mono text-caption text-foreground">
            <GitBranchIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
            <span className="truncate">{branch}</span>
            <span className="sr-only">branch</span>
          </span>
          <span className="hidden shrink-0 items-center gap-2 text-caption font-medium text-muted-foreground @md:inline-flex" aria-live="polite">
            {diffs.length} {diffs.length === 1 ? "file" : "files"} changed
            {diffs.length > 0 && <DiffStat added={added} removed={removed} />}
          </span>
          <span className="flex-1" />
          {!empty && !run.busy && (
            <Button variant="ghost" size="icon-sm" aria-label="New session" onClick={run.reset} className="text-ink-3 hover:text-foreground">
              <SquarePenIcon aria-hidden />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Changes, ${diffs.length} files`}
            onClick={() => setPanelOpen(true)}
            className="relative text-ink-3 hover:text-foreground @2xl:hidden"
          >
            <PanelRightIcon aria-hidden />
            {diffs.length > 0 && (
              <span aria-hidden className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-primary text-meta text-primary-foreground tabular-nums">
                {diffs.length}
              </span>
            )}
          </Button>
          <Button size="sm" disabled={diffs.length === 0 || run.busy} onClick={createPr}>
            <GitPullRequestIcon aria-hidden data-icon="inline-start" />
            Create PR
          </Button>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {empty ? (
              <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
                <EmptyState
                  suggestionLayout="list"
                  artwork={<SquareTerminalIcon className="size-11 rounded-sm bg-primary p-2 text-primary-foreground" strokeWidth={1.65} />}
                  greeting="What should we fix?"
                  description="Review edits and approve commands before they run."
                  suggestions={suggestions}
                  onSubmit={start}
                  composer={composer}
                />
              </div>
            ) : (
              <Thread streaming={run.busy} footer={composer} className="min-h-0 flex-1">
                <SessionTurns run={run} />
              </Thread>
            )}
          </div>
          <aside aria-label="Changes" className="hidden w-[44%] shrink-0 bg-surface shadow-[inset_1px_0_0_var(--border)] @2xl:block">
            <CodingAgentPanel run={run} />
          </aside>
        </div>
        <Drawer open={panelOpen} onOpenChange={setPanelOpen}>
          <DrawerContent container={rootRef}>
            <DrawerHeader className="sr-only">
              <DrawerTitle>Changes</DrawerTitle>
              <DrawerDescription>The diff, terminal output and files for this session.</DrawerDescription>
            </DrawerHeader>
            <div className="h-[70svh] pb-[env(safe-area-inset-bottom)]">
              <CodingAgentPanel run={run} />
            </div>
          </DrawerContent>
        </Drawer>
      </Toaster>
    </div>
  )
}

export { CodingAgent }
export type { CodingAgentProps }
