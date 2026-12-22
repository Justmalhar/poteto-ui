"use client"

import * as React from "react"
import { PanelRightOpenIcon, SquarePenIcon, PanelsTopLeftIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { Suggestions, type Suggestion } from "@/components/ai/suggestions"
import { Thread } from "@/components/ai/thread"
import { CanvasChatPanel } from "@/components/templates/canvas-chat-panel"
import { CanvasChatTurns } from "@/components/templates/canvas-chat-turns"
import { EDIT_SUGGESTIONS, SUGGESTIONS } from "@/components/templates/canvas-chat-data"
import { useCanvasChat } from "@/components/templates/use-canvas-chat"
import { useNarrow } from "@/components/templates/use-narrow"

const COMPACT_BELOW = 720

type CanvasChatProps = React.ComponentProps<"div"> & {
  greeting?: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
}

function CanvasChat({
  greeting = "What should we make?",
  description = "Drafts and components open in a canvas beside the chat. Ask for changes and each one becomes a new version.",
  suggestions = SUGGESTIONS,
  className,
  ...props
}: CanvasChatProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const compact = useNarrow(rootRef, COMPACT_BELOW)
  const chat = useCanvasChat()
  const empty = chat.turns.length === 0 && !chat.thinking
  const artifact = chat.artifact
  const showCanvas = chat.open && !!artifact
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const send = (text: string) => {
    setSent(true)
    chat.send(text)
  }
  const latestDone = artifact?.versions[artifact.versions.length - 1]?.status === "done"

  const composer = (
    <Composer
      status={chat.busy ? "streaming" : "idle"}
      onSubmit={send}
      autoFocus={sent}
      onStop={chat.stop}
      placeholder={empty ? "Describe a doc or a component" : artifact ? "Ask for a change" : "Ask a follow-up"}
    />
  )

  const panel = artifact && (
    <CanvasChatPanel
      artifact={artifact}
      version={chat.version}
      onVersionChange={(version) => chat.show(artifact.id, version)}
      onClose={() => chat.setOpen(false)}
    />
  )

  const main = (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col bg-background">
      <header className={cn("flex h-14 shrink-0 items-center gap-1 px-4", showCanvas && !compact && "shadow-[inset_0_-1px_0_var(--border)]")}>
        <span className="min-w-0 flex-1 truncate text-label font-medium text-foreground">
          {chat.artifacts[0]?.script.title ?? "Canvas"}
        </span>
        {artifact && !showCanvas && (
          <Button variant="ghost" size="sm" onClick={() => chat.show(artifact.id, chat.version)} className="text-ink-64 hover:text-foreground">
            <PanelRightOpenIcon aria-hidden data-icon="inline-start" />
            Canvas
          </Button>
        )}
        {!empty && (
          <Button size="sm" onClick={chat.reset}>
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New chat
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
          <EmptyState
            artwork={<PanelsTopLeftIcon className="size-10 text-chart-2" strokeWidth={1.65} />}
            greeting={greeting}
            description={description}
            suggestions={suggestions}
            onSubmit={send}
            composer={composer}
          />
        </div>
      ) : (
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          footer={
            <div className="flex flex-col gap-2">
              {latestDone && !chat.busy && <Suggestions items={EDIT_SUGGESTIONS} onSelect={send} />}
              {composer}
            </div>
          }
        >
          <CanvasChatTurns
            turns={chat.turns}
            artifacts={chat.artifacts}
            thinking={chat.thinking}
            activeKey={showCanvas ? `${artifact.id}-${chat.version}` : undefined}
            onOpen={chat.show}
          />
        </Thread>
      )}
    </div>
  )

  return (
    <div
      ref={rootRef}
      data-slot="canvas-chat"
      data-canvas={showCanvas ? (compact ? "drawer" : "split") : "closed"}
      className={cn("relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)}
      {...props}
    >
      {showCanvas && !compact ? (
        <ResizablePanelGroup key="split" orientation="horizontal">
          <ResizablePanel defaultSize="38%" minSize="28%" maxSize="55%">
            {main}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="62%" minSize="45%">
            <div className="h-full animate-in fade-in slide-in-from-right-4 duration-[420ms] ease-out-soft motion-reduce:slide-in-from-right-0">
              {panel}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        main
      )}
      {compact && (
        <Drawer open={showCanvas} onOpenChange={chat.setOpen}>
          <DrawerContent container={rootRef}>
            <DrawerHeader className="sr-only">
              <DrawerTitle>{artifact?.script.title ?? "Canvas"}</DrawerTitle>
              <DrawerDescription>The document or component the assistant is writing.</DrawerDescription>
            </DrawerHeader>
            <div className="h-[80svh] pb-[env(safe-area-inset-bottom)]">{panel}</div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

export { CanvasChat }
export type { CanvasChatProps }
