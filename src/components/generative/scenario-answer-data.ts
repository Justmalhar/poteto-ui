import type { ScenarioData, ScenarioForecast, ScenarioValues } from "@/components/generative/scenario-answer"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const CUSTOMERS_TODAY = 1450

const percent: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 1 }
const dollars: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 }

// Three digits are as many as a forecast can honestly promise.
const about: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumSignificantDigits: 3 }

/** Sample models shared by the scenario answer demos. Yours can be a formula or a request to your server. */
export function forecastRevenue(values: ScenarioValues): ScenarioForecast {
  let customers = CUSTOMERS_TODAY
  return {
    points: MONTHS.map((label, i) => {
      customers = customers * (1 - values.churn) + values.signups
      const value = customers * values.price * (i >= 5 ? 1 + values.rise : 1)
      const spread = value * (0.015 + i * 0.009)
      return { label, value, low: value - spread, high: value + spread }
    }),
  }
}

const revenueInputs: ScenarioData["inputs"] = [
  { id: "signups", label: "New customers a month", value: 60, min: 0, max: 160, step: 5, basis: { type: "guess", text: "A little above the 55 you had in November." }, seen: [30, 95] },
  { id: "churn", label: "Customers who leave each month", value: 0.032, min: 0, max: 0.1, step: 0.002, format: percent, basis: { type: "known", text: "Average of the last six months." }, seen: [0.02, 0.06] },
  { id: "price", label: "Average price a month", value: 58, min: 40, max: 90, step: 1, format: dollars, basis: { type: "known", text: "From your December invoices." } },
  { id: "rise", label: "Price rise in June", value: 0.05, min: 0, max: 0.2, step: 0.01, format: percent, basis: { type: "guess", text: "Not decided yet. Assumes nobody leaves over it." } },
]

const starting = (inputs: ScenarioData["inputs"]) => Object.fromEntries(inputs.map((input) => [input.id, input.value]))

export const revenueScenario: ScenarioData = {
  title: "Revenue next year",
  source: "Billing data to 18 December 2026",
  measure: "a month by December 2027",
  format: about,
  inputs: revenueInputs,
  baseline: forecastRevenue(starting(revenueInputs)),
}

export const cautiousYear: ScenarioValues = { signups: 40, churn: 0.044, rise: 0 }

/** Knows nothing past 80% answered by the assistant, so it returns null there. */
export function forecastSupport(values: ScenarioValues): ScenarioForecast | null {
  if (values.share > 0.8) return null
  return {
    points: MONTHS.map((label, i) => {
      const conversations = values.volume * 1.02 ** i
      const value = conversations * (values.share * 0.12 + (1 - values.share) * 4.5)
      const spread = value * (0.03 + i * 0.012)
      return { label, value, low: value - spread, high: value + spread }
    }),
  }
}

const supportInputs: ScenarioData["inputs"] = [
  { id: "share", label: "Answered by the assistant", value: 0.45, min: 0, max: 1, step: 0.05, format: percent, basis: { type: "guess", text: "The pilot reached 45%, with one team." }, seen: [0.3, 0.6] },
  { id: "volume", label: "Conversations a month", value: 6200, min: 2000, max: 12000, step: 200, basis: { type: "known", text: "November, all channels." }, seen: [4800, 7100] },
]

export const supportScenario: ScenarioData = {
  title: "Support cost next year",
  measure: "a month by December 2027",
  format: about,
  better: "lower",
  inputs: supportInputs,
  baseline: forecastSupport(starting(supportInputs))!,
}
