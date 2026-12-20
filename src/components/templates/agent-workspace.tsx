"use client"

import * as React from "react"
import { PanelRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import { ChatComposer, MODELS, modelName } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { SUGGESTIONS, useScriptedChat, type AssistantTurn } from "@/components/templates/use-scripted-chat"
import { WorkspaceHistory } from "@/components/templates/workspace-history"
import { WorkspacePanel } from "@/components/templates/workspace-panel"

type AgentWorkspaceProps = React.ComponentProps<"div"> & {
  defaultModel?: string
}

function Workspace({ defaultModel = MODELS[0].id }: { defaultModel?: string }) {
  const { isMobile } = useSidebar()
  const [model, setModel] = React.useState(defaultModel)
  const [activeId, setActiveId] = React.useState<string>()
  const [panelOpen, setPanelOpen] = React.useState(false)
  const chat = useScriptedChat({ model: modelName(model) })
  const empty = chat.turns.length === 0 && !chat.thinking
  const latest = [...chat.turns].reverse().find((turn): turn is AssistantTurn => turn.role === "assistant")

  const send = (text: string) => {
    if (empty) setActiveId(undefined)
    chat.send(text)
  }

  const composer = (
    <ChatComposer
      model={model}
      onModelChange={setModel}
      usedK={chat.usedK}
      busy={chat.busy}
      onSubmit={send}
      onStop={chat.stop}
      placeholder={empty ? "Ask the agent" : "Ask a follow-up"}
    />
  )

  const history = (
    <WorkspaceHistory
      mobile={isMobile}
      activeId={activeId}
      onNewChat={() => {
        setActiveId(undefined)
        chat.reset()
      }}
      onSelect={(item) => {
        setActiveId(item.id)
        chat.load(item.prompt)
      }}
    />
  )

  const main = (
    <div className="flex h-full min-h-0 min-w-0 flex-col bg-background">
      <header className="flex h-12 shrink-0 items-center gap-1 px-2 md:px-4">
        {isMobile && <SidebarTrigger aria-label="Chat history" />}
        <span className="min-w-0 flex-1 truncate px-1 text-label font-medium text-foreground">
          {latest?.script.title ?? "New chat"}
        </span>
        {isMobile && (
          <Button variant="ghost" size="icon" aria-label="Open artifact and tool output" onClick={() => setPanelOpen(true)}>
            <PanelRightIcon aria-hidden className="text-ink-3" />
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto pb-12">
          <EmptyState
            greeting="Hand it a task."
            description="The agent answers in the thread and puts files and tool output in the panel."
            suggestions={SUGGESTIONS.slice(0, 3)}
            onSubmit={send}
            composer={composer}
          />
        </div>
      ) : (
        <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1">
          <ChatTurns turns={chat.turns} thinking={chat.thinking} onResume={chat.resume} onRegenerate={chat.regenerate} />
        </Thread>
      )}
    </div>
  )

  if (isMobile) {
    return (
      <>
        {history}
        <div className="min-w-0 flex-1">{main}</div>
        <Drawer open={panelOpen} onOpenChange={setPanelOpen}>
          <DrawerContent>
            <DrawerHeader className="sr-only">
              <DrawerTitle>Artifact and tool output</DrawerTitle>
              <DrawerDescription>Files and tool calls from the latest reply.</DrawerDescription>
            </DrawerHeader>
            <div className="h-[60svh] pb-[env(safe-area-inset-bottom)]">
              <WorkspacePanel turn={latest} />
            </div>
          </DrawerContent>
        </Drawer>
      </>
    )
  }

  return (
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel defaultSize="24%" minSize="18%" maxSize="34%">
        {history}
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="46%" minSize="32%">
        {main}
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="30%" minSize="22%">
        <div className="h-full bg-surface">
          <WorkspacePanel turn={latest} />
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

function AgentWorkspace({ defaultModel, className, ...props }: AgentWorkspaceProps) {
  return (
    <SidebarProvider
      data-slot="agent-workspace"
      className={cn("h-full min-h-0 w-full overflow-hidden bg-background", className)}
      {...props}
    >
      <Workspace defaultModel={defaultModel} />
    </SidebarProvider>
  )
}

export { AgentWorkspace }
export type { AgentWorkspaceProps }
