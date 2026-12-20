import type { RunStep } from "@/components/dashboard/cost-waterfall"

export const RUN_STEPS: RunStep[] = [
  { id: "plan", label: "Plan the change", kind: "llm", cost: 0.184, tokens: 30_600 },
  { id: "search", label: "Code search", kind: "tool", cost: 0.012, tokens: 4_100 },
  { id: "reader", label: "Repo reader", kind: "agent", cost: 0.312, tokens: 96_400 },
  { id: "edit", label: "Write the patch", kind: "llm", cost: 0.246, tokens: 41_000 },
  { id: "tests", label: "Run tests", kind: "tool", cost: 0.031, tokens: 9_800 },
  { id: "fix", label: "Fix failing test", kind: "llm", cost: 0.097, tokens: 16_200 },
  { id: "review", label: "Reviewer", kind: "agent", cost: 0.158, tokens: 52_700 },
  { id: "browser", label: "Docs lookup", kind: "tool", cost: 0.006, tokens: 2_300 },
  { id: "summary", label: "Summarise for the PR", kind: "llm", cost: 0.041, tokens: 6_900 },
]

export const SHORT_RUN: RunStep[] = [
  { id: "answer", label: "Answer", kind: "llm", cost: 0.021, tokens: 3_500 },
  { id: "retrieve", label: "Retrieve docs", kind: "tool", cost: 0.004, tokens: 1_200 },
  { id: "rerank", label: "Rerank", kind: "llm", cost: 0.006, tokens: 1_900 },
]
