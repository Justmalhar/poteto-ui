"use client"

import * as React from "react"
import { FolderIcon, GitBranchIcon, PanelLeftIcon, PanelRightIcon, BlocksIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Toaster, createToastManager } from "@/components/ui/toast"
import type { ComposerAttachment } from "@/components/ai/attachments"
import { ComposerPanelChip, ComposerPanelMode } from "@/components/ai/composer-panel"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import { ChatComposer, MODELS, modelName, useComposerFiles } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { SUGGESTIONS, useScriptedChat, type AssistantTurn } from "@/components/templates/use-scripted-chat"
import { WorkspaceHistory, type HistoryItem } from "@/components/templates/workspace-history"
import { WorkspacePanel } from "@/components/templates/workspace-panel"
import { useNarrow } from "@/components/templates/use-narrow"

/**
 * Layout follows the workspace's own width, not the viewport, so it holds up inside a docs frame or a split view.
 * full: three panes. split: history moves to a sheet. compact: the panel moves to a bottom drawer too.
 */
type Layout = "compact" | "split" | "full"

const PROJECTS = [
  { value: "storefront", label: "storefront" },
  { value: "analytics", label: "analytics" },
]

const BRANCHES = [
  { value: "main", label: "main" },
  { value: "search-debounce", label: "search-debounce" },
  { value: "orders-index", label: "orders-index" },
]

type AgentWorkspaceProps = React.ComponentProps<"div"> & {
  defaultModel?: string
}

function AgentWorkspace({ defaultModel = MODELS[0].id, className, ...props }: AgentWorkspaceProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const belowSplit = useNarrow(rootRef, 640)
  const belowFull = useNarrow(rootRef, 1040)
  const layout: Layout = belowSplit ? "compact" : belowFull ? "split" : "full"
  const compact = layout === "compact"
  const [toasts] = React.useState(createToastManager)
  const [toastSlot, setToastSlot] = React.useState<HTMLDivElement | null>(null)
  const [model, setModel] = React.useState(defaultModel)
  const [project, setProject] = React.useState(PROJECTS[0].value)
  const [branch, setBranch] = React.useState(BRANCHES[0].value)
  const [mode, setMode] = React.useState("agent")
  const [activeId, setActiveId] = React.useState<string>()
  const [historyOpen, setHistoryOpen] = React.useState(false)
  const [panelOpen, setPanelOpen] = React.useState(false)
  const chat = useScriptedChat({ model: modelName(model) })
  const files = useComposerFiles((title, description) => toasts.add({ title, description, type: "error" }))
  const empty = chat.turns.length === 0 && !chat.thinking
  const latest = [...chat.turns].reverse().find((turn): turn is AssistantTurn => turn.role === "assistant")

  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const send = (text: string, attached: ComposerAttachment[] = files.take()) => {
    if (empty) setActiveId(undefined)
    setSent(true)
    chat.send(text, attached)
  }

  const composer = (
    <ChatComposer
      stacked
      model={model}
      onModelChange={setModel}
      usedK={chat.usedK}
      busy={chat.busy}
      files={files}
      onSubmit={send}
      autoFocus={sent}
      onStop={chat.stop}
      toastSlot={setToastSlot}
      placeholder={empty ? "Ask the agent" : "Ask a follow-up"}
      panel={
        <>
          <ComposerPanelChip
            icon={<FolderIcon />}
            options={PROJECTS}
            value={project}
            onValueChange={setProject}
            menuLabel="Project"
            aria-label="Project"
          />
          <ComposerPanelChip
            icon={<GitBranchIcon />}
            options={BRANCHES}
            value={branch}
            onValueChange={setBranch}
            menuLabel="Branch"
            aria-label="Branch"
          />
        </>
      }
      panelEnd={<ComposerPanelMode value={mode} onValueChange={setMode} />}
    />
  )

  const history = (
    <WorkspaceHistory
      activeId={activeId}
      className={layout === "full" ? undefined : "bg-transparent"}
      onNewChat={() => {
        setActiveId(undefined)
        chat.reset()
        setHistoryOpen(false)
      }}
      onSelect={(item: HistoryItem) => {
        setActiveId(item.id)
        chat.load(item.prompt)
        setHistoryOpen(false)
      }}
    />
  )

  const main = (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col bg-background">
      <header className={cn("flex shrink-0 items-center gap-1 px-2", compact ? "h-12" : "h-15")}>
        {layout !== "full" && (
          <Button variant="ghost" size="icon" aria-label="Chat history" onClick={() => setHistoryOpen(true)} className="text-ink-3 hover:text-foreground">
            <PanelLeftIcon aria-hidden />
          </Button>
        )}
        <span className="min-w-0 flex-1 truncate px-2 text-label font-medium text-foreground">
          {latest?.script.title ?? "Workspace"}
        </span>
        {compact && (
          <Button variant="ghost" size="icon" aria-label="Artifact and tool output" onClick={() => setPanelOpen(true)} className="text-ink-3 hover:text-foreground">
            <PanelRightIcon aria-hidden />
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
          <EmptyState
            artwork={<BlocksIcon className="size-10 text-chart-1" strokeWidth={1.65} />}
            greeting="What can I work on?"
            description="Pick a project and branch to get started."
            suggestions={SUGGESTIONS.slice(0, 3)}
            onSubmit={send}
            composer={composer}
          />
        </div>
      ) : (
        <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1">
          <ChatTurns
            turns={chat.turns}
            thinking={chat.thinking}
            onResume={chat.resume}
            onRegenerate={chat.regenerate}
            onSelectVersion={chat.selectVersion}
          />
        </Thread>
      )}
    </div>
  )

  const panel = (
    <div className="h-full bg-surface">
      <WorkspacePanel turn={latest} />
    </div>
  )

  return (
    <Toaster toastManager={toasts} contained container={toastSlot}>
      <SidebarProvider
        ref={rootRef}
        data-slot="agent-workspace"
        data-layout={layout}
        className={cn("relative h-full min-h-0 w-full overflow-hidden bg-background", className)}
        {...props}
      >
        {layout === "full" ? (
          <ResizablePanelGroup key="full" orientation="horizontal">
            <ResizablePanel defaultSize="24%" minSize="18%" maxSize="34%">
              {history}
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="46%" minSize="32%">
              {main}
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="30%" minSize="22%">
              {panel}
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : layout === "split" ? (
          <ResizablePanelGroup key="split" orientation="horizontal">
            <ResizablePanel defaultSize="60%" minSize="45%">
              {main}
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="40%" minSize="30%">
              {panel}
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          main
        )}
        {layout !== "full" && (
          <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
            <SheetContent container={rootRef} side="left" showCloseButton={false} className="gap-0 overflow-hidden bg-sidebar p-0 data-[side=left]:w-72 data-[side=left]:max-w-[calc(100%-1rem)]">
              <SheetHeader className="sr-only">
                <SheetTitle>Chat history</SheetTitle>
                <SheetDescription>Search past chats or start a new one.</SheetDescription>
              </SheetHeader>
              {history}
            </SheetContent>
          </Sheet>
        )}
        {compact && (
          <Drawer open={panelOpen} onOpenChange={setPanelOpen}>
            <DrawerContent container={rootRef}>
              <DrawerHeader className="sr-only">
                <DrawerTitle>Artifact and tool output</DrawerTitle>
                <DrawerDescription>Files and tool calls from the latest reply.</DrawerDescription>
              </DrawerHeader>
              <div className="h-[60svh] pb-[env(safe-area-inset-bottom)]">
                <WorkspacePanel turn={latest} />
              </div>
            </DrawerContent>
          </Drawer>
        )}
      </SidebarProvider>
    </Toaster>
  )
}

export { AgentWorkspace }
export type { AgentWorkspaceProps }
