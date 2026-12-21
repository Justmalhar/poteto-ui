"use client"

import * as React from "react"
import { FileCodeIcon, WrenchIcon } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/ai/code-block"
import { ToolCall } from "@/components/ai/tool-call"
import { current, type AssistantTurn } from "@/components/templates/use-scripted-chat"

function PanelEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center">
      <FileCodeIcon aria-hidden className="size-8 text-ink-3" strokeWidth={1.5} />
      <p className="max-w-44 text-ui text-balance text-muted-foreground">{children}</p>
    </div>
  )
}

function WorkspacePanel({ turn }: { turn?: AssistantTurn }) {
  const artifact = turn?.script.artifact
  const tool = turn?.script.tool
  const status = turn && current(turn).status
  const codeReady = status === "done"
  return (
    <Tabs defaultValue="artifact" className="flex h-full min-h-0 flex-col gap-3 p-3">
      <TabsList className="w-full">
        <TabsTrigger value="artifact">
          <FileCodeIcon aria-hidden />
          Artifact
        </TabsTrigger>
        <TabsTrigger value="tool">
          <WrenchIcon aria-hidden />
          Tool output
        </TabsTrigger>
      </TabsList>
      <TabsContent value="artifact" className="min-h-0 flex-1 overflow-y-auto">
        {artifact && codeReady ? (
          <CodeBlock code={artifact.code} language={artifact.language} filename={artifact.filename} lineNumbers />
        ) : (
          <PanelEmpty>{turn ? "The artifact appears when the reply finishes." : "Files the assistant writes show up here."}</PanelEmpty>
        )}
      </TabsContent>
      <TabsContent value="tool" className="min-h-0 flex-1 overflow-y-auto">
        {tool && turn ? (
          <ToolCall
            name={tool.name}
            description={turn.script.title}
            status={status === "streaming" ? "running" : "done"}
            args={tool.args}
            result={status === "streaming" ? undefined : tool.result}
            duration={status === "streaming" ? undefined : 1.4}
            defaultOpen
          />
        ) : (
          <PanelEmpty>Tool calls from the latest reply show up here.</PanelEmpty>
        )}
      </TabsContent>
    </Tabs>
  )
}

export { WorkspacePanel }
