import type { TokenFlowRecord } from "@/components/dashboard/token-flow-model"

// Blended dollars per million tokens.
const MODELS = { "Claude Sonnet": 6, "Claude Haiku": 1.6, "GPT mini": 0.9 } as const
type Model = keyof typeof MODELS

type Source = { name: string; perRequest: number; /** Millions of tokens per model. */ tokens: Partial<Record<Model, number>>; /** Shares that end as a handoff, a retry and a failure. */ ends: [number, number, number] }

function flows(sources: Source[]): TokenFlowRecord[] {
  return sources.flatMap(({ name, perRequest, tokens, ends: [handoff, retried, failed] }) =>
    Object.entries(tokens).flatMap(([model, millions]) => {
      // Smaller models fail a little more often on the same work.
      const strain = model === "Claude Sonnet" ? 1 : 1.35
      const shares: [string, number, boolean][] = [
        ["Answered", 1 - handoff - (retried + failed) * strain, false],
        ["Handed to a person", handoff, false],
        ["Retried", retried * strain, true],
        ["Failed", failed * strain, true],
      ]
      return shares.map(([outcome, part, wasted]) => {
        const count = millions * part * 1_000_000
        return { source: name, model, outcome, wasted, tokens: Math.round(count), cost: (count / 1_000_000) * MODELS[model as Model], requests: Math.round(count / perRequest) }
      })
    })
  )
}

const REST: Source[] = [
  { name: "Support inbox", perRequest: 5200, tokens: { "Claude Sonnet": 96, "Claude Haiku": 88 }, ends: [0.17, 0.04, 0.02] },
  { name: "Sales research", perRequest: 11800, tokens: { "Claude Sonnet": 58, "GPT mini": 74 }, ends: [0, 0.06, 0.03] },
  { name: "Docs search", perRequest: 2100, tokens: { "Claude Haiku": 92, "GPT mini": 61 }, ends: [0.02, 0.01, 0.01] },
  { name: "Meeting notes", perRequest: 16400, tokens: { "Claude Haiku": 67 }, ends: [0, 0.02, 0.01] },
  { name: "Invoice matching", perRequest: 3900, tokens: { "Claude Haiku": 14, "GPT mini": 9 }, ends: [0.08, 0.03, 0.02] },
  { name: "Onboarding guide", perRequest: 2800, tokens: { "GPT mini": 12 }, ends: [0.05, 0.01, 0.01] },
]

/** One week at a fictional company. Code review loops on large diffs, which is where most of the waste comes from. */
export const WEEK = flows([{ name: "Code review", perRequest: 21500, tokens: { "Claude Sonnet": 112, "Claude Haiku": 36 }, ends: [0, 0.24, 0.11] }, ...REST])

/** The week after large diffs were split before review. */
export const WEEK_AFTER = flows([{ name: "Code review", perRequest: 12600, tokens: { "Claude Sonnet": 81, "Claude Haiku": 34 }, ends: [0, 0.05, 0.02] }, ...REST])
