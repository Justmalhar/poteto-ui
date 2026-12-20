import type { AgentNode } from "@/components/dashboard/agent-tree"

export const AGENT_TREE: AgentNode = {
  id: "orchestrator",
  name: "Launch orchestrator",
  model: "Opus 5.5",
  status: "running",
  cost: 0.18,
  elapsed: 412,
  children: [
    {
      id: "research",
      name: "Market research",
      model: "Sonnet 5.5",
      status: "done",
      cost: 0.21,
      elapsed: 164,
      children: [
        { id: "crawl", name: "Crawl changelogs", model: "Haiku 5.5", status: "done", cost: 0.04, elapsed: 58 },
        { id: "summarise", name: "Summarise findings", model: "Sonnet 5.5", status: "done", cost: 0.09, elapsed: 71 },
      ],
    },
    {
      id: "copy",
      name: "Write launch copy",
      model: "Opus 5.5",
      status: "waiting",
      cost: 0.33,
      elapsed: 236,
      approval: "Publish the blog post to the website",
    },
    {
      id: "qa",
      name: "QA the pricing page",
      model: "Sonnet 5.5",
      status: "running",
      cost: 0.12,
      elapsed: 97,
      children: [
        { id: "screens", name: "Screenshot breakpoints", model: "Haiku 5.5", status: "failed", cost: 0.02, elapsed: 31 },
        { id: "links", name: "Check links", model: "Haiku 5.5", status: "running", cost: 0.01, elapsed: 22 },
      ],
    },
  ],
}
