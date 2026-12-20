"use client"

import * as React from "react"
import { ChevronRightIcon, FileCode2Icon, FileTextIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Message } from "@/components/ai/message"
import { ThreadItem } from "@/components/ai/thread"
import type { Artifact, CanvasTurn } from "@/components/templates/use-canvas-chat"

function ArtifactChip({ artifact, version, active, onOpen }: { artifact: Artifact; version: number; active: boolean; onOpen: () => void }) {
  const status = artifact.versions[version].status
  const Icon = artifact.script.kind === "react" ? FileCode2Icon : FileTextIcon
  const caption = status === "streaming" ? `Writing v${version + 1}` : status === "stopped" ? `v${version + 1} stopped` : `Version ${version + 1}`
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-pressed={active}
      className={cn(
        "press flex w-full max-w-sm items-center gap-3 rounded-lg bg-card p-2.5 pr-3 text-left shadow-ring outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint focus-visible:shadow-focus",
        active && "bg-wash-faint"
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-wash text-ink-3">
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label font-medium text-foreground">{artifact.script.title}</span>
        <span className={cn("truncate text-caption text-muted-foreground", status === "streaming" && "text-shimmer")}>{caption}</span>
      </span>
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
    </button>
  )
}

type CanvasChatTurnsProps = {
  turns: CanvasTurn[]
  artifacts: Artifact[]
  thinking: boolean
  activeKey?: string
  onOpen: (artifactId: string, version: number) => void
}

function CanvasChatTurns({ turns, artifacts, thinking, activeKey, onOpen }: CanvasChatTurnsProps) {
  return (
    <>
      {turns.map((turn) => {
        if (turn.role === "user") {
          return (
            <ThreadItem key={turn.id} messageId={turn.id}>
              <Message role="user">{turn.text}</Message>
            </ThreadItem>
          )
        }
        const artifact = artifacts.find((a) => a.id === turn.artifactId)
        if (!artifact) return null
        const version = artifact.versions[turn.version]
        return (
          <ThreadItem key={turn.id} messageId={turn.id}>
            <Message role="assistant">
              <div className="flex flex-col gap-3 p-px">
                {version.status === "done" && <p>{version.variant.reply}</p>}
                {version.status === "stopped" && <p className="text-muted-foreground">Stopped. What is written so far is kept in the canvas.</p>}
                <ArtifactChip
                  artifact={artifact}
                  version={turn.version}
                  active={activeKey === `${artifact.id}-${turn.version}`}
                  onOpen={() => onOpen(artifact.id, turn.version)}
                />
              </div>
            </Message>
          </ThreadItem>
        )
      })}
      {thinking && (
        <ThreadItem messageId="thinking">
          <AgentThinking label="Thinking" />
        </ThreadItem>
      )}
    </>
  )
}

export { CanvasChatTurns }
