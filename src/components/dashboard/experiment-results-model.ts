/** A difference from the control and how sure it is, as your statistics job worked it out. */
type ExperimentRange = { diff: number; low: number; high: number }

type ExperimentArm = { id: string; name: string; /** What is different about it. */ detail?: string; answers: number; rate: number }
type ExperimentVariant = ExperimentArm & { range: ExperimentRange }

type ExperimentGuardrail = {
  id: string
  label: string
  format?: Intl.NumberFormatOptions
  /** Which way hurts. */
  worse?: "higher" | "lower"
  /** Largest change for the worse you accept, as a share of the control. */
  limit: number
  /** One value for the control and each variant, by id. */
  values: Record<string, number>
}

type ExperimentGroup = { id: string; name: string; /** Answers behind the comparison, by variant id. */ answers: Record<string, number>; ranges: Record<string, ExperimentRange> }

type Experiment = {
  control: ExperimentArm
  variants: ExperimentVariant[]
  /** Answers each arm needs before the result means anything. Decide it before the test starts. */
  needed: number
  better?: "higher" | "lower"
  guardrails?: ExperimentGuardrail[]
  groups?: ExperimentGroup[]
  /** A smaller group is shown as too few answers and never counts as worse. */
  groupNeeded?: number
}

type Effect = "early" | "better" | "worse" | "unclear"

/** Only a range that stays on one side of zero says better or worse. */
function effectOf({ low, high }: ExperimentRange, enough: boolean, better: Experiment["better"] = "higher"): Effect {
  if (!enough) return "early"
  if (low > 0) return better === "higher" ? "better" : "worse"
  if (high < 0) return better === "higher" ? "worse" : "better"
  return "unclear"
}

/** Change for one guardrail as a share of the control, and whether it is past the limit. Any step up from zero is infinite. */
function guardrailOf({ values, limit, worse = "higher" }: ExperimentGuardrail, control: string, variant: string) {
  const by = values[variant] - values[control]
  const change = by && by / Math.abs(values[control])
  return { change, broken: (worse === "higher" ? change : -change) > limit }
}

type Verdict = {
  kind: "early" | "win" | "held" | "tie" | "loss"
  /** The variant the verdict is about. */
  variant?: ExperimentVariant
  /** Answers still to come, over every arm. */
  missing: number
  broken: ExperimentGuardrail[]
  worseGroups: ExperimentGroup[]
  /** A variant that gained more but was passed over because of a guardrail or a group. */
  passedOver?: ExperimentVariant
}

/** The one plain answer. A win with a broken guardrail or a group that got worse is held back. */
function verdictOf({ control, variants, needed, better, guardrails = [], groups = [], groupNeeded = 200 }: Experiment): Verdict {
  const missing = [control, ...variants].reduce((sum, arm) => sum + Math.max(0, needed - arm.answers), 0)
  const none = { missing, broken: [], worseGroups: [] }
  if (missing) return { kind: "early", ...none }
  const gain = (variant: ExperimentVariant) => (better === "lower" ? -variant.range.diff : variant.range.diff)
  const winners = variants
    .filter((variant) => effectOf(variant.range, true, better) === "better")
    .sort((a, b) => gain(b) - gain(a))
    .map((variant) => ({
      variant,
      broken: guardrails.filter((guardrail) => guardrailOf(guardrail, control.id, variant.id).broken),
      worseGroups: groups.filter((group) => group.ranges[variant.id] && effectOf(group.ranges[variant.id], (group.answers[variant.id] ?? 0) >= groupNeeded, better) === "worse"),
    }))
  if (!winners.length) return { kind: variants.length && variants.every((variant) => effectOf(variant.range, true, better) === "worse") ? "loss" : "tie", ...none }
  const clean = winners.find((winner) => !winner.broken.length && !winner.worseGroups.length)
  return { missing, kind: clean ? "win" : "held", ...(clean ?? winners[0]), passedOver: clean && clean !== winners[0] ? winners[0].variant : undefined }
}

export { effectOf, guardrailOf, verdictOf }
export type { Effect, Experiment, ExperimentArm, ExperimentGroup, ExperimentGuardrail, ExperimentRange, ExperimentVariant, Verdict }
