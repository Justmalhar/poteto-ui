export type Testimonial = {
  quote: string
  name: string
  role: string
  company?: string
  // A phrase inside the quote set in full ink while the rest stays muted.
  highlight?: string
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "We put Poteto in front of 40,000 support tickets a month. It answers a third of them outright and drafts the rest with sources my team can check in seconds.",
    highlight: "answers a third of them outright",
    name: "Priya Raman",
    role: "Head of Support",
    company: "Fernhill",
  },
  {
    quote: "The first assistant our legal team trusted, because every claim links back to the clause it came from.",
    highlight: "every claim links back to the clause",
    name: "Daniel Okafor",
    role: "General Counsel",
    company: "Northwind Labs",
  },
  {
    quote: "I asked it to reconcile two quarters of invoices against our ledger. It ran the analysis, showed me the code and flagged the eleven rows that did not match.",
    highlight: "flagged the eleven rows that did not match",
    name: "Mei Tanaka",
    role: "Finance Lead",
    company: "Atelier Nine",
  },
  {
    quote: "Approvals before every tool call sold our security review. Nothing runs that someone did not allow.",
    highlight: "Nothing runs that someone did not allow.",
    name: "Lucas Moreau",
    role: "CISO",
    company: "Brightline",
  },
  {
    quote: "Onboarding used to take a week of shadowing. Now new hires ask Poteto, and it answers from our own runbooks.",
    highlight: "it answers from our own runbooks",
    name: "Sara Lindqvist",
    role: "Engineering Manager",
    company: "Polar Grid",
  },
  {
    quote: "Switching models is one dropdown. We route quick replies to Swift and long research to Deep, and our bill fell by half.",
    highlight: "our bill fell by half",
    name: "Arjun Mehta",
    role: "CTO",
    company: "Ledgerly",
  },
  {
    quote: "It remembers how I like my briefs written and never forgets which accounts are mine.",
    name: "Hannah Brooks",
    role: "Account Director",
    company: "Monarch",
  },
  {
    quote: "Our researchers run forty searches before lunch. Poteto reads every source, and the citations land exactly where the claim is.",
    highlight: "the citations land exactly where the claim is",
    name: "Tomás Herrera",
    role: "Research Director",
    company: "Open Field Institute",
  },
  {
    quote: "The API was a weekend to wire up. Streaming, tool calls and usage were all there on day one.",
    name: "Grace Liu",
    role: "Staff Engineer",
    company: "Kitewing",
  },
]
