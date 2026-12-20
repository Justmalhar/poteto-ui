import type { BreakdownRecord } from "@/components/dashboard/breakdown-chart"

const DAYS = ["Dec 8", "Dec 9", "Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14"]
const MODELS = [
  { name: "Claude Sonnet 4.5", share: 0.42, perMillion: 6 },
  { name: "Claude Haiku 4.5", share: 0.27, perMillion: 1.6 },
  { name: "GPT-4.1", share: 0.18, perMillion: 4.5 },
  { name: "Gemini 2.5 Pro", share: 0.09, perMillion: 5 },
  { name: "Llama 3.3 70B", share: 0.04, perMillion: 0.7 },
]
const PROJECTS = [
  { name: "Support desk", share: 0.46 },
  { name: "Code review", share: 0.33 },
  { name: "Docs search", share: 0.21 },
]
const AGENTS = [
  { name: "Triage", share: 0.38 },
  { name: "Researcher", share: 0.34 },
  { name: "Writer", share: 0.28 },
]

// A deterministic jitter in [0.75, 1.25) so every combination wobbles differently per day.
const jitter = (a: number, b: number) => 1 + 0.25 * Math.sin(a * 12.9898 + b * 78.233)

export const USAGE_RECORDS: BreakdownRecord[] = DAYS.flatMap((period, d) =>
  MODELS.flatMap((model, m) =>
    PROJECTS.flatMap((project, p) =>
      AGENTS.map((agent, a) => {
        const tokens = Math.round(2_400_000 * model.share * project.share * agent.share * jitter(d + 1, m * 9 + p * 3 + a) * (1 + d * 0.04))
        return {
          period,
          model: model.name,
          project: project.name,
          agent: agent.name,
          tokens,
          cost: (tokens / 1_000_000) * model.perMillion,
          requests: Math.round(tokens / (1800 + m * 300)),
        }
      })
    )
  )
)
