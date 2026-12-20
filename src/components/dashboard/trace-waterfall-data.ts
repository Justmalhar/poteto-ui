import type { TraceSpan } from "@/components/dashboard/trace-waterfall"

// Seconds from the start of the run.
export const TRACE_RUN: TraceSpan = {
  id: "run",
  name: "support-triage run_8f21",
  kind: "agent",
  start: 0,
  duration: 14.2,
  cost: 0.0412,
  input: "Ticket 2291: \"I was charged twice for my March invoice and want a refund.\"",
  output: "Refund of $49.00 drafted and sent for approval.",
  children: [
    { id: "classify", name: "Classify ticket", kind: "llm", start: 0.1, duration: 1.4, cost: 0.0031, tokens: 1840, input: "Classify the ticket into billing, bug, account or other.", output: "{ \"category\": \"billing\", \"urgency\": \"high\" }" },
    {
      id: "research",
      name: "Billing researcher",
      kind: "agent",
      start: 1.6,
      duration: 7.9,
      cost: 0.0214,
      input: "Find the duplicate charge for customer cus_4821 in March.",
      output: "Two charges of $49.00 on 3 March, one is a retry duplicate.",
      children: [
        { id: "plan", name: "Plan lookup", kind: "llm", start: 1.7, duration: 1.1, cost: 0.0024, tokens: 1320, input: "Plan the lookups needed to confirm a duplicate charge.", output: "1. list_invoices 2. list_charges 3. compare" },
        { id: "invoices", name: "list_invoices", kind: "tool", start: 2.9, duration: 0.6, input: "{ \"customer\": \"cus_4821\", \"month\": \"2026-03\" }", output: "{ \"invoices\": [\"in_77A\"] }" },
        { id: "charges", name: "list_charges", kind: "tool", start: 3.6, duration: 4.3, input: "{ \"invoice\": \"in_77A\" }", output: "{ \"charges\": [\"ch_1\", \"ch_2\"], \"amount\": 4900 }" },
        { id: "compare", name: "Compare charges", kind: "llm", start: 8.0, duration: 1.4, cost: 0.0041, tokens: 2210, input: "Are ch_1 and ch_2 the same purchase?", output: "Yes, ch_2 is a retry of ch_1 after a timeout." },
      ],
    },
    { id: "crm", name: "update_crm", kind: "tool", start: 9.6, duration: 0.9, input: "{ \"ticket\": 2291, \"tag\": \"duplicate-charge\" }", error: "CRM returned 429 Too Many Requests after 3 attempts" },
    { id: "draft", name: "Draft reply", kind: "llm", start: 10.6, duration: 3.5, cost: 0.0102, tokens: 3960, input: "Write a short reply confirming the refund.", output: "Hi Sam, you were charged twice on 3 March. We have refunded $49.00, it should land in 5 to 10 days." },
  ],
}
