"use client"

import * as React from "react"
import { PlusIcon, RotateCwIcon, Trash2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { StatusIcon, STATUS_LABELS } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { connectProblem, disconnect, edgeId, findNode, freshId, nodeName, patchNode, portsOf, removeBranch, targets, type WorkflowBranch, type WorkflowField, type WorkflowGraph, type WorkflowNode, type WorkflowProblem } from "@/components/templates/workflow-canvas-graph"
import { KINDS } from "@/components/templates/workflow-canvas-kinds"
import { formatCost, formatSeconds, type WorkflowStepRun } from "@/components/templates/workflow-canvas-run"
import type { WorkflowActions } from "@/components/templates/use-workflow-editor"

const MAX_BRANCHES = 5

type StepSettingsProps = {
  node: WorkflowNode
  graph: WorkflowGraph
  fields: WorkflowField[]
  problems: WorkflowProblem[]
  actions: WorkflowActions
}

/** Everything about one step that can be changed, connections included, so nothing needs a pointer. */
function StepSettings({ node, graph, fields, problems, actions }: StepSettingsProps) {
  const id = React.useId()
  const mine = problems.filter((problem) => problem.nodeId === node.id)
  const other = mine.filter((problem) => !problem.fieldId)
  const ports = portsOf(node)
  const patch = (next: Partial<WorkflowNode>, key: string) => actions.change(patchNode(graph, node.id, next), `${key}:${node.id}`)
  const named = node.kind === "condition" || node.kind === "approval"

  return (
    <div className="flex flex-col gap-5">
      {other.length > 0 && (
        <ul className="flex flex-col gap-1.5 rounded-md bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] px-3 py-2.5 text-ui">
          {other.map((problem) => (
            <li key={problem.id}>{problem.text}</li>
          ))}
        </ul>
      )}
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
        <Input id={`${id}-name`} data-field="name" value={node.name} placeholder="Untitled step" onChange={(event) => patch({ name: event.target.value }, "name")} />
      </Field>
      {fields.map((field) => {
        const value = node.values?.[field.id] ?? ""
        const problem = mine.find((p) => p.fieldId === field.id)
        const shared = {
          id: `${id}-${field.id}`,
          "data-field": field.id,
          value,
          "aria-invalid": !!problem || undefined,
          "aria-describedby": problem ? `${id}-${field.id}-error` : undefined,
          onChange: (event: { target: { value: string } }) => patch({ values: { ...node.values, [field.id]: event.target.value } }, `field-${field.id}`),
        }
        return (
          <Field key={field.id}>
            <FieldLabel htmlFor={shared.id}>{field.label}</FieldLabel>
            {field.options ? (
              <NativeSelect className="w-full" {...shared}>
                <NativeSelectOption value="">Choose</NativeSelectOption>
                {[...new Set([...field.options, ...(value ? [value] : [])])].map((option) => (
                  <NativeSelectOption key={option} value={option}>
                    {option}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            ) : field.multiline ? (
              <Textarea placeholder={field.placeholder} {...shared} />
            ) : (
              <Input placeholder={field.placeholder} {...shared} />
            )}
            {problem && (
              <FieldError role={undefined} id={`${id}-${field.id}-error`}>
                {problem.text}
              </FieldError>
            )}
          </Field>
        )
      })}

      <section aria-label="What comes next" className="flex flex-col gap-3">
        <h3 className="text-ui font-medium">{named ? "Branches" : "What comes next"}</h3>
        {ports.map((port) => {
          const next = targets(graph, node.id, port.id)
          const way = port.label ?? "Next step"
          return (
            <div key={port.id} className="flex flex-col gap-2 rounded-md bg-wash-faint p-2.5">
              {named ? (
                <div className="flex gap-1.5">
                  <Input
                    aria-label="Branch name"
                    data-field="branches"
                    value={port.label}
                    aria-invalid={!port.label?.trim() || undefined}
                    className="bg-card"
                    onChange={(event) => patch({ branches: (ports as WorkflowBranch[]).map((b) => (b.id === port.id ? { ...b, label: event.target.value } : b)) }, `branch-${port.id}`)}
                  />
                  {ports.length > 2 && (
                    <Button variant="ghost" size="icon" aria-label={`Remove the branch ${way}`} onClick={() => actions.change(removeBranch(graph, node, port.id), undefined, `${way} removed`)}>
                      <XIcon />
                    </Button>
                  )}
                </div>
              ) : (
                port.label && <p className="px-0.5 text-caption font-medium text-muted-foreground">{port.label}</p>
              )}
              {next.map((to) => (
                <div key={to} className="flex h-7 items-center gap-1.5 ps-0.5">
                  <span className="min-w-0 flex-1 truncate text-ui">{nodeName(findNode(graph, to)!)}</span>
                  <Button variant="ghost" size="icon-sm" aria-label={`Disconnect ${nodeName(findNode(graph, to)!)}`} onClick={() => actions.change(disconnect(graph, edgeId({ from: node.id, port: port.id, to })), undefined, "Connection removed")}>
                    <XIcon />
                  </Button>
                </div>
              ))}
              <NativeSelect className="w-full bg-card rounded-sm" size="sm" aria-label={`Connect ${way} to`} value="" onChange={(event) => actions.connect({ from: node.id, port: port.id }, event.target.value)}>
                <NativeSelectOption value="" disabled>
                  {next.length ? "Also connect to" : "Connect to"}
                </NativeSelectOption>
                {graph.nodes
                  .filter((other) => other.id !== node.id && other.kind !== "trigger" && !next.includes(other.id))
                  .map((other) => {
                    const refused = connectProblem(graph, { from: node.id, port: port.id }, other.id)
                    return (
                      <NativeSelectOption key={other.id} value={other.id} disabled={!!refused}>
                        {nodeName(other)}
                        {refused && ` (${refused.split(".")[0].toLowerCase()})`}
                      </NativeSelectOption>
                    )
                  })}
              </NativeSelect>
            </div>
          )
        })}
        {named && ports.length < MAX_BRANCHES && (
          <Button variant="secondary" size="sm" className="self-start" onClick={() => actions.change(patchNode(graph, node.id, { branches: [...(ports as WorkflowBranch[]), { id: freshId(ports.map((p) => p.id), "branch-"), label: `Branch ${ports.length + 1}` }] }), undefined, "Branch added")}>
            <PlusIcon data-icon="inline-start" />
            Add a branch
          </Button>
        )}
      </section>

      <Button variant="destructive" size="sm" className="self-start" onClick={() => actions.remove(node.id)}>
        <Trash2Icon data-icon="inline-start" />
        Delete step
      </Button>
    </div>
  )
}

/** What a step did in this run, and what to do about it. */
function StepResult({ node, run, fields, onDecide, onRetry }: { node: WorkflowNode; run?: WorkflowStepRun; fields: WorkflowField[]; onDecide?: (nodeId: string, branch: string) => void; onRetry?: (nodeId: string) => void }) {
  const status = run?.status ?? "queued"
  const facts: [string, string][] = []
  if (run?.seconds !== undefined) facts.push(["Time", formatSeconds(run.seconds)])
  if (run?.cost !== undefined) facts.push(["Cost", formatCost(run.cost)])
  if (run?.attempt !== undefined) facts.push(["Tries", run.attempts ? `${run.attempt} of ${run.attempts}` : `${run.attempt}`])
  if (run?.round !== undefined) facts.push(["Rounds", run.rounds ? `${run.round} of ${run.rounds}` : `${run.round}`])
  const branch = node.kind !== "loop" && portsOf(node).find((port) => port.id === run?.branch)?.label
  if (branch) facts.push(["Went to", branch])

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-center gap-2 text-label font-medium">
        <StatusIcon aria-hidden status={status} />
        {status === "queued" ? "Not reached yet" : STATUS_LABELS[status]}
      </p>
      {status === "waiting" && (
        <div className="flex flex-col gap-3">
          <p className="text-label">{run?.question ?? node.values?.question}</p>
          {onDecide && (
            <div className="flex flex-wrap gap-2">
              {portsOf(node).map((port, i) => (
                <Button key={port.id} variant={i ? "secondary" : "default"} onClick={() => onDecide(node.id, port.id)}>
                  {port.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
      {run?.error && (
        <div className="flex flex-col items-start gap-3">
          <p className="w-full rounded-md bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] px-3 py-2.5 text-ui [overflow-wrap:anywhere]">{run.error}</p>
          {status === "failed" && onRetry && (
            <Button onClick={() => onRetry(node.id)}>
              <RotateCwIcon data-icon="inline-start" />
              Retry from here
            </Button>
          )}
        </div>
      )}
      {facts.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-md bg-wash-faint p-3">
          {facts.map(([name, value]) => (
            <div key={name} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-caption font-medium text-muted-foreground">{name}</dt>
              <dd className="truncate text-label font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {run?.output && <Part title="Result">{run.output}</Part>}
      {fields.map((field) => node.values?.[field.id] && !(status === "waiting" && field.id === "question") && <Part key={field.id} title={field.label}>{node.values[field.id]}</Part>)}
    </div>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-caption font-medium text-muted-foreground">{title}</h3>
      <p className="text-ui leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap">{children}</p>
    </div>
  )
}

/** The kind of step, for the top of the panel. */
const kindLine = (node: WorkflowNode) => `${KINDS[node.kind].label}. ${KINDS[node.kind].description}.`

export { StepResult, StepSettings, kindLine }
