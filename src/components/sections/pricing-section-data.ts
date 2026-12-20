export type Billing = "monthly" | "yearly"

export type PlanFeature = { label: string; included?: boolean }

export type PricingPlan = {
  id: string
  name: string
  description: string
  // Per month. The yearly figure is the monthly equivalent of the annual price. null means quoted on request.
  price: { monthly: number; yearly: number } | null
  unit?: string
  cta: string
  href?: string
  recommended?: boolean
  badge?: string
  features: PlanFeature[]
}

export type EnterpriseOffer = {
  name: string
  description: string
  features: string[]
  cta: string
  href?: string
}

export type ApiModel = {
  id: string
  name: string
  description: string
  // USD per million tokens.
  input: number
  output: number
}

export const PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "For trying Poteto on everyday questions.",
    price: { monthly: 0, yearly: 0 },
    cta: "Start for free",
    features: [
      { label: "Poteto Swift model" },
      { label: "40 messages a day" },
      { label: "Web search with sources" },
      { label: "Poteto Deep reasoning", included: false },
      { label: "File uploads and analysis", included: false },
      { label: "Shared projects", included: false },
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description: "For people who reach for an assistant all day.",
    price: { monthly: 25, yearly: 20 },
    cta: "Get Plus",
    recommended: true,
    badge: "Recommended",
    features: [
      { label: "Poteto Swift and Deep" },
      { label: "Unlimited messages" },
      { label: "Web search with sources" },
      { label: "Deep reasoning, 100 runs a week" },
      { label: "File uploads and analysis" },
      { label: "Shared projects", included: false },
    ],
  },
  {
    id: "team",
    name: "Team",
    description: "For teams that share projects and context.",
    price: { monthly: 36, yearly: 30 },
    unit: "per seat a month",
    cta: "Start a team trial",
    features: [
      { label: "Everything in Plus" },
      { label: "Shared projects and memory" },
      { label: "Admin console and SSO" },
      { label: "Deep reasoning, unlimited" },
      { label: "Workspace chats never used for training" },
      { label: "Priority support" },
    ],
  },
]

export const ENTERPRISE: EnterpriseOffer = {
  name: "Enterprise",
  description: "Custom limits, a dedicated region and a security review for organisations with more than 150 seats.",
  features: ["SAML and SCIM", "Data residency", "Audit log export", "99.9% uptime SLA"],
  cta: "Talk to sales",
}

export const API_MODELS: ApiModel[] = [
  { id: "swift", name: "Poteto Swift", description: "Fast replies for chat and routing", input: 0.4, output: 1.6 },
  { id: "core", name: "Poteto Core", description: "The everyday model for most products", input: 3, output: 12 },
  { id: "deep", name: "Poteto Deep", description: "Long reasoning for agents and research", input: 12, output: 48 },
]
