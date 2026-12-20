"use client"

import * as React from "react"
import { PanelRightOpenIcon, SquarePenIcon } from "lucide-react"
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

const COMPACT_BELOW = 720

/** Starts wide so the server render and first paint agree; a ResizeObserver corrects it before the canvas ever opens. */
function useCompact(ref: React.RefObject<HTMLElement | null>) {
  const [compact, setCompact] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setCompact(el.getBoundingClientRect().width < COMPACT_BELOW)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return compact
}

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
  const compact = useCompact(rootRef)
  const chat = useCanvasChat()
  const empty = chat.turns.length === 0 && !chat.thinking
  const artifact = chat.artifact
  const showCanvas = chat.open && !!artifact
  const latestDone = artifact?.versions[artifact.versions.length - 1]?.status === "done"

  const composer = (
    <Composer
      status={chat.busy ? "streaming" : "idle"}
      onSubmit={chat.send}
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
      <header className="flex h-12 shrink-0 items-center gap-1 px-3">
        <span className="min-w-0 flex-1 truncate text-label font-medium text-foreground">
          {chat.artifacts[0]?.script.title ?? "New chat"}
        </span>
        {artifact && !showCanvas && (
          <Button variant="ghost" size="sm" onClick={() => chat.show(artifact.id, chat.version)} className="text-ink-64 hover:text-foreground">
            <PanelRightOpenIcon aria-hidden data-icon="inline-start" />
            Canvas
          </Button>
        )}
        {!empty && (
          <Button variant="ghost" size="sm" onClick={chat.reset} className="text-ink-64 hover:text-foreground">
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New chat
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto pb-12">
          <EmptyState greeting={greeting} description={description} suggestions={suggestions} onSubmit={chat.send} composer={composer} />
        </div>
      ) : (
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          footer={
            <div className="flex flex-col gap-2">
              {latestDone && !chat.busy && <Suggestions items={EDIT_SUGGESTIONS} onSelect={chat.send} />}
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
      className={cn("flex h-full min-h-0 w-full overflow-hidden bg-background", className)}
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
          <DrawerContent>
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
