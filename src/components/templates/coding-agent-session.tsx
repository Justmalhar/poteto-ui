"use client"

import * as React from "react"
import { FilePenIcon, FileTextIcon, TerminalIcon } from "lucide-react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { StoppedRun } from "@/components/ai/stopped-run"
import { TaskList } from "@/components/ai/task-list"
import { TerminalBlock } from "@/components/ai/terminal-block"
import { ThreadItem } from "@/components/ai/thread"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"
import { STEPS, type CodeStep } from "@/components/templates/coding-agent-data"
import { applies, type CodingSession, type Session } from "@/components/templates/coding-agent-run"

const TOOL_ICONS: Record<string, React.ReactNode> = { "Read file": <FileTextIcon />, "Edit file": <FilePenIcon /> }

function StepView({ run, session, step, index }: { run: CodingSession; session: Session; step: CodeStep; index: number }) {
  const current = index === session.index && session.status !== "done"
  const live = current && session.status === "running"
  switch (step.kind) {
    case "say": {
      const shown = current ? session.shown : step.text.length
      if (shown === 0) return live ? <AgentThinking label="Working" /> : null
      return <MarkdownText text={step.text.slice(0, shown)} streaming={live && shown < step.text.length} />
    }
    case "tasks":
      return <TaskList title="Tasks" items={run.tasks} readOnly className="w-full" />
    case "tool":
      if (current && session.status === "stopped") return null
      return (
        <ToolCall
          name={step.name}
          icon={TOOL_ICONS[step.name]}
          description={String(step.args.path)}
          status={current ? "running" : "done"}
          args={step.args}
          result={current ? undefined : step.result}
          duration={current ? undefined : step.ms / 1000}
        />
      )
    case "approve":
      if (current && session.status === "running") return null
      if (!current && session.decision === "approved") {
        return <ToolCall name="Run shell command" icon={<TerminalIcon />} description="Approved by you" status="done" args={{ command: step.command }} />
      }
      if (current && session.status === "stopped") {
        return (
          <ToolCall
            name="Run shell command"
            icon={<TerminalIcon />}
            description="Stopped before you decided, so it never ran"
            status="cancelled"
            args={{ command: step.command }}
          />
        )
      }
      return (
        <ToolApproval
          name="Run shell command"
          icon={<TerminalIcon />}
          description="The agent wants to run this in your workspace"
          command={step.command}
          approveLabel="Approve"
          autoFocus={session.status === "waiting"}
          onApprove={run.approve}
          onDeny={run.deny}
        />
      )
    case "terminal": {
      const lines = current ? step.lines.slice(0, session.shown) : step.lines
      return (
        <TerminalBlock
          command={step.command}
          lines={lines}
          status={current && session.status !== "stopped" ? "running" : "ok"}
          duration={current ? undefined : 0.18}
          collapseAfter={8}
        />
      )
    }
  }
}

function SessionTurns({ run }: { run: CodingSession }) {
  const { session } = run
  if (!session) return null
  const last = session.status === "done" ? STEPS.length - 1 : session.index
  return (
    <>
      <ThreadItem messageId="prompt">
        <Message role="user">{session.prompt}</Message>
      </ThreadItem>
      {/* Paint containment on thread items clips rings; the inset leaves room for focus rings. */}
      <ThreadItem messageId="agent" className="-m-1 p-1">
        <div className="flex min-w-0 flex-col gap-3" aria-live="off">
          {STEPS.slice(0, last + 1).map((step, index) =>
            applies(step, session.decision) ? (
              <StepView key={index} run={run} session={session} step={step} index={index} />
            ) : null
          )}
        </div>
      </ThreadItem>
      {session.status === "stopped" && (
        <ThreadItem messageId="stopped">
          <StoppedRun label="Stopped by you" />
        </ThreadItem>
      )}
    </>
  )
}

export { SessionTurns }
