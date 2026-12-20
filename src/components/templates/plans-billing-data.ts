import type { UsageCategory } from "@/components/dashboard/usage-meter"

type BillingInterval = "monthly" | "yearly"

type Plan = {
  id: string
  name: string
  tagline: string
  /** Price per month when billed monthly, in dollars. */
  monthly: number
  /** Price per month when billed yearly, in dollars. */
  yearly: number
  /** Credits included each cycle. */
  credits: number
  features: string[]
}

type Subscription = { plan: string; interval: BillingInterval }

type BillingCycle = {
  /** Display text such as "Jan 1". */
  renewsOn: string
  days: number
  daysLeft: number
}

type Invoice = {
  id: string
  /** ISO date, used to sort. */
  date: string
  label: string
  description: string
  amount: number
  status: "paid" | "refunded" | "failed"
}

type PaymentMethod = { brand: string; last4: string; expires: string; name: string }

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "For trying Poteto on small questions",
    monthly: 0,
    yearly: 0,
    credits: 50_000,
    features: ["50K credits a month", "Poteto Fast and Mini", "3 projects"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For daily work with files and agents",
    monthly: 20,
    yearly: 16,
    credits: 1_000_000,
    features: ["1M credits a month", "Every model, including Large", "Unlimited projects", "Agent runs and connectors"],
  },
  {
    id: "max",
    name: "Max",
    tagline: "For long agent runs and heavy research",
    monthly: 100,
    yearly: 80,
    credits: 6_000_000,
    features: ["6M credits a month", "Priority at peak hours", "Longer context and outputs", "Early access to new models"],
  },
]

const SUBSCRIPTION: Subscription = { plan: "pro", interval: "monthly" }

const CYCLE: BillingCycle = { renewsOn: "Jan 1", days: 31, daysLeft: 11 }

const USAGE: UsageCategory[] = [
  { id: "chat", label: "Chat", value: 412_300 },
  { id: "agents", label: "Agent runs", value: 268_900 },
  { id: "tools", label: "Tool calls", value: 96_400 },
  { id: "files", label: "Reading files", value: 41_200 },
]

// Seeded so the sparkline matches on the server and the client.
const DAILY = Array.from({ length: 20 }, (_, i) => Math.round(30_000 + 14_000 * Math.sin(i * 0.9) + ((i * 7919) % 11) * 1_500))

const INVOICES: Invoice[] = [
  { id: "INV-2412", date: "2026-12-01", label: "Dec 1, 2026", description: "Pro, monthly", amount: 20, status: "paid" },
  { id: "INV-2318", date: "2026-11-01", label: "Nov 1, 2026", description: "Pro, monthly", amount: 20, status: "paid" },
  { id: "INV-2207", date: "2026-10-14", label: "Oct 14, 2026", description: "Extra credits, 500K", amount: 10, status: "paid" },
  { id: "INV-2196", date: "2026-10-01", label: "Oct 1, 2026", description: "Pro, monthly", amount: 20, status: "failed" },
  { id: "INV-2104", date: "2026-09-01", label: "Sep 1, 2026", description: "Pro, monthly", amount: 20, status: "paid" },
  { id: "INV-1988", date: "2026-08-19", label: "Aug 19, 2026", description: "Max, monthly", amount: 100, status: "refunded" },
  { id: "INV-1960", date: "2026-08-01", label: "Aug 1, 2026", description: "Pro, monthly", amount: 20, status: "paid" },
  { id: "INV-1843", date: "2026-07-01", label: "Jul 1, 2026", description: "Pro, monthly", amount: 20, status: "paid" },
]

const PAYMENT_METHOD: PaymentMethod = { brand: "Visa", last4: "4242", expires: "08/28", name: "Ada Okafor" }

const BILLING_EMAIL = "billing@northwind.dev"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 })
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })

const price = (plan: Plan, interval: BillingInterval) => (interval === "yearly" ? plan.yearly : plan.monthly)

export { BILLING_EMAIL, CYCLE, DAILY, INVOICES, PAYMENT_METHOD, PLANS, SUBSCRIPTION, USAGE, price, usd, usdCents }
export type { BillingCycle, BillingInterval, Invoice, PaymentMethod, Plan, Subscription }
