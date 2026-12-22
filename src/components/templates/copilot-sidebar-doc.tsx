"use client"

import * as React from "react"
import { ChevronRightIcon, FileTextIcon, SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { Block } from "@/components/templates/copilot-sidebar-data"

type CopilotSidebarDocProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  blocks: Block[]
  selectedId?: string
  changedId?: string
  onSelect: (id: string | undefined) => void
  paneOpen: boolean
  onTogglePane: () => void
  toggleRef: React.Ref<HTMLButtonElement>
}

/** The host: a quiet document editor. Paragraphs are selectable so the copilot can work on one. */
function CopilotSidebarDoc({ blocks, selectedId, changedId, onSelect, paneOpen, onTogglePane, toggleRef, className, ...props }: CopilotSidebarDocProps) {
  return (
    <div className={cn("flex h-full min-h-0 w-full min-w-0 flex-col bg-background", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center gap-2 px-4">
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1 text-ui font-medium">
          <FileTextIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          <span className="hidden shrink-0 text-muted-foreground @sm:inline">Product</span>
          <ChevronRightIcon aria-hidden className="hidden size-3.5 shrink-0 text-ink-3 @sm:inline" />
          <span className="truncate text-foreground" aria-current="page">
            Offline mode launch brief
          </span>
        </nav>
        <span className="hidden shrink-0 text-caption text-muted-foreground @lg:inline">Edited just now</span>
        <AvatarGroup className="hidden -space-x-0.5 [--card:var(--background)] @md:flex">
          {["AK", "JL", "SR"].map((initials) => (
            <Avatar key={initials} size="sm">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
        <Button
          ref={toggleRef}
          variant={paneOpen ? "secondary" : "default"}
          size="sm"
          aria-pressed={paneOpen}
          onClick={onTogglePane}
          className="shrink-0"
        >
          <SparklesIcon aria-hidden data-icon="inline-start" />
          Copilot
        </Button>
      </header>
      <div
        className="min-h-0 flex-1 overflow-y-auto"
        onClick={(event) => {
          if (event.target === event.currentTarget) onSelect(undefined)
        }}
      >
        <article className="mx-auto flex max-w-[680px] flex-col gap-1 px-4 pt-6 pb-16 @md:px-10 @md:pt-10">
          {blocks.map((block) => {
            if (block.kind === "title")
              return (
                <h1 key={block.id} className="mb-3 px-3 text-heading font-medium text-foreground @md:text-figure/[38px]">
                  {block.text}
                </h1>
              )
            if (block.kind === "heading")
              return (
                <h2 key={block.id} className="mt-5 mb-1 px-3 text-title font-medium text-foreground">
                  {block.text}
                </h2>
              )
            const selected = block.id === selectedId
            return (
              <p
                key={block.id === changedId ? `${block.id}-${block.text.length}` : block.id}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                onClick={() => onSelect(selected ? undefined : block.id)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return
                  event.preventDefault()
                  onSelect(selected ? undefined : block.id)
                }}
                className={cn(
                  "focus-ring cursor-text rounded-sm px-3 py-2 text-prose font-normal text-ink-2 transition-[background-color,box-shadow] duration-[160ms] hover:bg-wash-faint",
                  selected && "bg-[color-mix(in_srgb,var(--pt-pick)_9%,var(--background))] text-foreground shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--pt-pick)_55%,transparent)] hover:bg-[color-mix(in_srgb,var(--pt-pick)_9%,var(--background))]",
                  block.id === changedId && "animate-in fade-in duration-[420ms] motion-reduce:animate-none"
                )}
              >
                {block.text}
              </p>
            )
          })}
        </article>
      </div>
    </div>
  )
}

export { CopilotSidebarDoc }
