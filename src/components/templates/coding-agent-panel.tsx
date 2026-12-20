"use client"

import * as React from "react"
import { ChevronRightIcon, FileCodeIcon, FileIcon, FolderIcon, FolderOpenIcon, FolderTreeIcon, GitCompareIcon, TerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@/components/ui/code-block"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TerminalBlock } from "@/components/ai/terminal-block"
import { DIFFS, STEPS, TREE, type FileDiff, type TreeNode } from "@/components/templates/coding-agent-data"
import type { CodingSession } from "@/components/templates/coding-agent-run"

const count = (diff: FileDiff, type: "added" | "removed") => diff.lines.filter((line) => line.type === type).length

function DiffStat({ added, removed, className }: { added: number; removed: number; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 gap-1.5 font-mono text-caption tabular-nums", className)}>
      <span className="text-ok">+{added}</span>
      <span className="text-destructive">-{removed}</span>
      <span className="sr-only">
        {added} lines added, {removed} removed
      </span>
    </span>
  )
}

function FileDiffView({ diff }: { diff: FileDiff }) {
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCodeIcon aria-hidden />
          {diff.path}
        </CodeBlockTitle>
        <DiffStat added={count(diff, "added")} removed={count(diff, "removed")} className="ms-auto" />
      </CodeBlockHeader>
      <CodeBlockContent>
        {diff.lines.map((line, index) => (
          <CodeBlockLine key={index} variant={line.type === "context" ? "default" : line.type}>
            {line.text}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function TreeItem({ node, depth, changed }: { node: TreeNode; depth: number; changed: string[] }) {
  const [open, setOpen] = React.useState(true)
  const pad = { paddingInlineStart: 8 + depth * 14 }
  if (node.children) {
    return (
      <li>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          style={pad}
          className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-xs pe-2 text-left text-ui font-medium text-foreground outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus"
        >
          <ChevronRightIcon aria-hidden className={cn("size-3.5 shrink-0 text-ink-3 transition-transform duration-[160ms] motion-reduce:transition-none", open && "rotate-90")} />
          {open ? <FolderOpenIcon aria-hidden className="size-4 shrink-0 text-ink-3" /> : <FolderIcon aria-hidden className="size-4 shrink-0 text-ink-3" />}
          <span className="truncate">{node.name}</span>
        </button>
        {open && (
          <ul>
            {node.children.map((child) => (
              <TreeItem key={child.name} node={child} depth={depth + 1} changed={changed} />
            ))}
          </ul>
        )}
      </li>
    )
  }
  const modified = !!node.path && changed.includes(node.path)
  return (
    <li
      style={{ paddingInlineStart: 8 + depth * 14 + 20 }}
      className="flex h-7 min-w-0 items-center gap-1.5 pe-2 text-ui font-medium text-muted-foreground data-[modified]:text-foreground"
      data-modified={modified || undefined}
    >
      <FileIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
      <span className="min-w-0 flex-1 truncate">{node.name}</span>
      {modified && (
        <span className="font-mono text-caption text-warn" aria-label="Modified">
          M
        </span>
      )}
    </li>
  )
}

function PanelEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-1 py-10 text-center text-ui text-muted-foreground">{children}</p>
}

function CodingAgentPanel({ run, className }: { run: CodingSession; className?: string }) {
  const diffs = DIFFS.filter((diff) => run.changed.includes(diff.path))
  const { session } = run
  const terminalIndex = STEPS.findIndex((step) => step.kind === "terminal")
  const terminal = STEPS[terminalIndex]
  const ranTests = session?.decision === "approved" && terminal?.kind === "terminal" && session.index >= terminalIndex
  const testsLive = ranTests && session.index === terminalIndex && session.status === "running"

  return (
    <Tabs defaultValue="diff" className={cn("flex h-full min-h-0 flex-col gap-3 p-3", className)}>
      <TabsList className="w-full">
        <TabsTrigger value="diff">
          <GitCompareIcon aria-hidden />
          Diff
        </TabsTrigger>
        <TabsTrigger value="terminal">
          <TerminalIcon aria-hidden />
          Terminal
        </TabsTrigger>
        <TabsTrigger value="files">
          <FolderTreeIcon aria-hidden />
          Files
        </TabsTrigger>
      </TabsList>
      <TabsContent value="diff" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {diffs.length ? diffs.map((diff) => <FileDiffView key={diff.path} diff={diff} />) : <PanelEmpty>Edits the agent makes show up here as a diff.</PanelEmpty>}
      </TabsContent>
      <TabsContent value="terminal" className="min-h-0 flex-1 overflow-y-auto">
        {ranTests && terminal.kind === "terminal" ? (
          <TerminalBlock
            command={terminal.command}
            lines={testsLive ? terminal.lines.slice(0, session.shown) : terminal.lines}
            status={testsLive ? "running" : "ok"}
            duration={testsLive ? undefined : 0.18}
            collapseAfter={40}
          />
        ) : (
          <PanelEmpty>{session?.decision === "denied" ? "You denied the test run." : "Commands the agent runs show up here once you approve them."}</PanelEmpty>
        )}
      </TabsContent>
      <TabsContent value="files" className="min-h-0 flex-1 overflow-y-auto">
        <ul aria-label="Workspace files" className="flex flex-col">
          {TREE.map((node) => (
            <TreeItem key={node.name} node={node} depth={0} changed={run.changed} />
          ))}
        </ul>
      </TabsContent>
    </Tabs>
  )
}

export { CodingAgentPanel, DiffStat }
