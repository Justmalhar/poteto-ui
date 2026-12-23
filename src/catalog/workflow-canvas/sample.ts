import type { WorkflowGraph } from "@/components/templates/workflow-canvas-graph"
import type { WorkflowRun } from "@/components/templates/workflow-canvas-run"

// Sales at Harbor Desk, a made-up help desk product. A demo request becomes a booked link, an email, or a person's job.
export const LEAD_GRAPH: WorkflowGraph = {
  nodes: [
    { id: "request", kind: "trigger", name: "Demo request arrives", x: 248, y: 0, values: { when: "Form submitted", source: "harbordesk.example/demo" } },
    { id: "company", kind: "tool", name: "Look up the company", x: 248, y: 116, values: { tool: "Company search", input: "The email domain from the form" } },
    {
      id: "size",
      kind: "condition",
      name: "How big is the team?",
      x: 206,
      y: 232,
      values: { rule: "Number of people in support" },
      branches: [
        { id: "small", label: "Under 10" },
        { id: "middle", label: "10 to 200" },
        { id: "large", label: "Over 200" },
      ],
    },
    { id: "link", kind: "tool", name: "Send a booking link", x: -8, y: 348, values: { tool: "Send email", input: "The self-serve booking template" } },
    { id: "fit", kind: "model", name: "Note what fits", x: 248, y: 348, values: { model: "Claude Haiku 5.5", prompt: "List three things about this company that match what we sell." } },
    {
      id: "ask",
      kind: "approval",
      name: "Ask Maya Chen",
      x: 512,
      y: 348,
      values: { person: "Maya Chen", question: "Should the agent write to them first?" },
      branches: [
        { id: "agent", label: "Let it write" },
        { id: "person", label: "I will reply" },
      ],
    },
    { id: "polish", kind: "loop", name: "Polish the email", x: 360, y: 464, values: { until: "It reads well and names the company", rounds: "3" } },
    { id: "assign", kind: "tool", name: "Hand it to Maya", x: 616, y: 464, values: { tool: "Create a CRM task", input: "The request and the company profile" } },
    { id: "write", kind: "model", name: "Write the email", x: 216, y: 580, values: { model: "Claude Opus 5.6", prompt: "Write a first reply under 120 words. Offer two times to talk." } },
    { id: "send", kind: "tool", name: "Send the email", x: 472, y: 580, values: { tool: "Send email", input: "The last version from the loop" } },
  ],
  edges: [
    { from: "request", port: "out", to: "company" },
    { from: "company", port: "out", to: "size" },
    { from: "size", port: "small", to: "link" },
    { from: "size", port: "middle", to: "fit" },
    { from: "size", port: "large", to: "ask" },
    { from: "fit", port: "out", to: "polish" },
    { from: "ask", port: "agent", to: "polish" },
    { from: "ask", port: "person", to: "assign" },
    { from: "polish", port: "each", to: "write" },
    { from: "write", port: "out", to: "polish" },
    { from: "polish", port: "done", to: "send" },
  ],
}

export const LEAD_RUN: WorkflowRun = {
  name: "Run 1,284",
  status: "done",
  seconds: 94,
  steps: {
    request: { status: "done", seconds: 0.2, output: "Priya Nair, Northwind Freight. \"We answer 4,000 tickets a week and want to see routing.\"" },
    company: { status: "done", seconds: 6.4, cost: 0.004, attempt: 2, attempts: 3, output: "Northwind Freight. Rotterdam, 3,100 people, about 260 in support. Uses two help desks today." },
    size: { status: "done", seconds: 0.1, branch: "large", output: "260 people in support, so Over 200." },
    link: { status: "skipped" },
    fit: { status: "skipped" },
    ask: { status: "done", seconds: 61, branch: "agent", question: "Northwind Freight has 260 people in support. Should the agent write to them first?", output: "Maya Chen chose Let it write." },
    polish: { status: "done", seconds: 25, round: 2, rounds: 3, branch: "done", output: "Stopped after round 2. It reads well and names the company." },
    assign: { status: "skipped" },
    write: { status: "done", seconds: 24, cost: 0.0312, output: "Hi Priya, 4,000 tickets a week across two help desks is a lot of copying. Could I show you routing on your own queue? Tuesday 10:00 or Thursday 15:00 would work." },
    send: { status: "done", seconds: 1.3, cost: 0.0004, output: "Sent to Priya Nair. Replies go to Maya Chen." },
  },
}
