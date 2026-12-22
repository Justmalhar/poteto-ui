import type { ExperimentResultsProps } from "@/components/dashboard/experiment-results"
import type { ExperimentRange } from "@/components/dashboard/experiment-results-model"

type Arm = { id: string; name: string; detail?: string; answers: number; rate: number }

/** Stands in for your statistics job: a 95% range for the difference of two shares. */
export function rangeOf(variant: Pick<Arm, "answers" | "rate">, control: Pick<Arm, "answers" | "rate">): ExperimentRange {
  const spread = (arm: Pick<Arm, "answers" | "rate">) => (arm.rate * (1 - arm.rate)) / arm.answers
  const diff = variant.rate - control.rate
  const reach = 1.96 * Math.sqrt(spread(variant) + spread(control))
  return { diff, low: diff - reach, high: diff + reach }
}

/** Name, answers per arm, then the control's share and each variant's. */
type GroupRow = [string, number, number, Record<string, number>]

export function experiment(control: Arm, arms: Arm[], groups: GroupRow[] = []): Pick<ExperimentResultsProps, "control" | "variants" | "groups"> {
  return {
    control,
    variants: arms.map((arm) => ({ ...arm, range: rangeOf(arm, control) })),
    groups: groups.map(([name, answers, before, rates]) => ({
      id: name,
      name,
      answers: Object.fromEntries(Object.keys(rates).map((id) => [id, answers])),
      ranges: Object.fromEntries(Object.entries(rates).map(([id, rate]) => [id, rangeOf({ answers, rate }, { answers, rate: before })])),
    })),
  }
}

export const guardrails = (cost: Record<string, number>, first: Record<string, number>): ExperimentResultsProps["guardrails"] => [
  { id: "cost", label: "Cost per chat", format: { style: "currency", currency: "USD", minimumFractionDigits: 3 }, limit: 0.1, values: cost },
  { id: "first", label: "Time to first word", format: { style: "unit", unit: "second", minimumFractionDigits: 1 }, limit: 0.15, values: first },
]
