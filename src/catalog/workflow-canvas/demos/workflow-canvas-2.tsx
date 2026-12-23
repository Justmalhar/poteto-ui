"use client"

import * as React from "react"
import { WorkflowCanvas, type WorkflowGraph } from "@/components/templates/workflow-canvas"

const TRIAGE: WorkflowGraph = {
  nodes: [
    { id: "mail", kind: "trigger", name: "Support email arrives", x: 248, y: 0, values: { when: "Email received", source: "help@fernhill.example" } },
    { id: "sort", kind: "model", name: "Sort the message", x: 248, y: 116, values: { prompt: "Say whether this is about billing, a bug or something else." } },
    {
      id: "topic",
      kind: "condition",
      name: "What is it about?",
      x: 206,
      y: 232,
      values: { rule: "The topic the model gave" },
      branches: [
        { id: "billing", label: "Billing" },
        { id: "bug", label: "A bug" },
        { id: "other", label: "Other" },
      ],
    },
    { id: "invoice", kind: "tool", name: "Find the invoice", x: -8, y: 348, values: { tool: "Company search", input: "The sender's address" } },
    { id: "report", kind: "tool", name: "Open a bug report", x: 248, y: 348, values: { tool: "Create a CRM task", input: "The message and its attachments" } },
    { id: "reply", kind: "model", name: "Draft the reply", x: 120, y: 464, values: { model: "Claude Opus 5.6", prompt: "Answer in under 100 words, in the customer's language." } },
    { id: "slack", kind: "tool", name: "Tell the team", x: 504, y: 464, values: { tool: "Post to Slack", input: "A one line summary" } },
  ],
  edges: [
    { from: "mail", port: "out", to: "sort" },
    { from: "sort", port: "out", to: "topic" },
    { from: "topic", port: "billing", to: "invoice" },
    { from: "topic", port: "bug", to: "report" },
    { from: "invoice", port: "out", to: "reply" },
    { from: "report", port: "out", to: "reply" },
  ],
}

export default function WorkflowCanvasEdit() {
  const [graph, setGraph] = React.useState(TRIAGE)
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <WorkflowCanvas title="Sort support email" graph={graph} onGraphChange={setGraph} onRun={() => {}} defaultSelectedId="sort" />
    </div>
  )
}
