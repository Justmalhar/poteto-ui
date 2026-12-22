type AlertMetric = {
  id: string
  /** Name in the menu, such as "Spend". */
  label: string
  /** The same inside a sentence, such as "spend". */
  subject: string
  /** Said after the value, such as " an hour". */
  unit?: string
  format?: Intl.NumberFormatOptions
  /** Epoch milliseconds of the first value. */
  start: number
  stepMinutes: number
  /** Oldest first, one per step. Null where nothing was measured. */
  values: (number | null)[]
}

type AlertRule = {
  id: string
  /** Id of an entry in metrics. */
  metric: string
  direction: "above" | "below"
  threshold: number
  /** How long the value stays past the threshold before anyone hears about it. */
  minutes: number
  /** Ids of people and channels. */
  notify: string[]
  /** 24 hour clock text in the time zone of the panel. Alerts wait until it ends. */
  quiet?: { from: string; to: string }
  enabled?: boolean
  /** When the snooze ends, in words, such as "tomorrow, 08:00". */
  snoozedUntil?: string
}

/** One time the rule went off, as indexes into the values. */
type AlertFiring = {
  /** First value past the threshold. */
  start: number
  /** The value that made it fire, once the wait was over. */
  fired: number
  /** Last value past the threshold. */
  end: number
  worst: number
}

type Condition = Pick<AlertRule, "direction" | "threshold" | "minutes">

/** Every time a rule goes off on a series. The count, the marks and the firing state all read this one list. */
function firingsOf({ values, stepMinutes }: Pick<AlertMetric, "values" | "stepMinutes">, { direction, threshold, minutes }: Condition) {
  const need = Math.max(1, Math.ceil(minutes / stepMinutes))
  const found: AlertFiring[] = []
  let start = -1
  for (let i = 0; i <= values.length; i++) {
    const value = i < values.length ? values[i] : null
    const past = value !== null && (direction === "above" ? value > threshold : value < threshold)
    if (past && start < 0) start = i
    if (past || start < 0) continue
    if (i - start >= need) {
      const span = values.slice(start, i) as number[]
      found.push({ start, fired: start + need - 1, end: i - 1, worst: direction === "above" ? Math.max(...span) : Math.min(...span) })
    }
    start = -1
  }
  return found
}

/** Rounds to 1, 2 or 5 times a power of ten, which is how people pick a step. */
function niceStep(rough: number) {
  const power = 10 ** Math.floor(Math.log10(rough || 1))
  const part = rough / power
  return (part >= 5 ? 5 : part >= 2 ? 2 : 1) * power
}
const snap = (value: number, step: number) => Number((Math.round(value / step) * step).toPrecision(12))

/** The plot's range. It ignores the draft threshold, so the axis stays still while someone drags. */
function rangeOf(values: (number | null)[], direction: AlertRule["direction"], threshold: number) {
  const known = values.filter((value) => value !== null)
  const high = Math.max(...known, threshold)
  const low = Math.min(...known, threshold)
  const room = (high - low) * 0.15 || 1
  return { low: direction === "below" && low > high * 0.3 ? Math.max(0, low - room) : Math.min(0, low), high: high + room }
}

/** The nearest calmer threshold that still catches the worst times, or undefined when none does. */
function calmer(metric: Pick<AlertMetric, "values" | "stepMinutes">, rule: Condition, most: number) {
  const { low, high } = rangeOf(metric.values, rule.direction, rule.threshold)
  const step = niceStep((high - low) / 40)
  for (let n = 1; n <= 40; n++) {
    const threshold = snap(rule.threshold + (rule.direction === "above" ? n : -n) * step, step)
    const count = firingsOf(metric, { ...rule, threshold }).length
    if (!count) return
    if (count <= most) return { threshold, count }
  }
}

/** A first threshold for a metric nobody set one for: past it 3 percent of the time. */
function startingThreshold({ values }: Pick<AlertMetric, "values">, direction: AlertRule["direction"]) {
  const known = values.filter((value) => value !== null).sort((a, b) => a - b)
  if (!known.length) return 0
  const value = known[Math.floor((known.length - 1) * (direction === "above" ? 0.97 : 0.03))]
  return snap(value, niceStep(Math.abs(value) / 20))
}

/** Whether a clock time falls in quiet hours, which often run past midnight. */
function isQuiet(time: string, quiet: AlertRule["quiet"]) {
  if (!quiet || quiet.from === quiet.to) return false
  return quiet.from < quiet.to ? time >= quiet.from && time < quiet.to : time >= quiet.from || time < quiet.to
}

export { calmer, firingsOf, isQuiet, niceStep, rangeOf, snap, startingThreshold }
export type { AlertFiring, AlertMetric, AlertRule }
