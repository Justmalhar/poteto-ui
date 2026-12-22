import type { DiagramData } from "@/components/generative/diagram-answer"

/** Sample diagram tool outputs shared by the diagram answer demos. */
export const refundFlow: DiagramData = {
  title: "Refund process",
  source: "Northwind support handbook",
  summary: "Small refunds go straight through. Anything over $50 waits for a person.",
  nodes: [
    { id: "ask", label: "Customer asks", kind: "end", note: "By chat, email or phone. The order number is enough to start." },
    { id: "order", label: "Find the order", kind: "data", note: "The assistant reads the order and the payment. It cannot change them here." },
    { id: "size", label: "Over $50?", kind: "decision", note: "Counted per order, with tax and delivery." },
    { id: "review", label: "Support reviews", kind: "person", note: "Someone on the support team approves it or writes back. Most answers come the same day." },
    { id: "pay", label: "Refund the card", note: "It goes back to the card the customer paid with." },
    { id: "tell", label: "Tell the customer", kind: "end", note: "With the amount and the day it should arrive." },
  ],
  edges: [
    { from: "ask", to: "order" },
    { from: "order", to: "size" },
    { from: "size", to: "review", label: "Yes" },
    { from: "size", to: "pay", label: "No" },
    { from: "review", to: "pay", label: "Approved" },
    { from: "pay", to: "tell" },
  ],
}

export const deployRun: DiagramData = {
  title: "Tonight's deploy",
  source: "Build 2214, started 9:02 PM",
  summary: "The tests failed once and the agent fixed them. It now waits for you before the release.",
  nodes: [
    { id: "build", label: "Build", detail: "2 min 14 s", status: "done" },
    { id: "test", label: "Run the tests", detail: "412 passed", status: "done", note: "One test failed on the first try. All 412 passed after the fix." },
    { id: "fix", label: "Fix the test", detail: "1 file changed", status: "done", note: "The date in checkout.test.ts was fixed to last month." },
    { id: "ok", label: "Your approval", detail: "Asked at 9:11 PM", kind: "person", status: "waiting", note: "Nothing reaches customers until you say yes." },
    { id: "ship", label: "Release", detail: "Not started", status: "queued" },
    { id: "watch", label: "Watch for errors", detail: "For 30 min", status: "queued" },
  ],
  edges: [
    { from: "build", to: "test" },
    { from: "test", to: "fix", label: "Failed" },
    { from: "fix", to: "test", label: "Again" },
    { from: "test", to: "ok", label: "Passed" },
    { from: "ok", to: "ship" },
    { from: "ship", to: "watch" },
  ],
}

export const triageFlow: DiagramData = {
  title: "Where a message goes",
  source: "Northwind support",
  summary: "One agent reads each message, three can answer it, and every reply is logged.",
  nodes: [
    { id: "in", label: "Message arrives", kind: "end" },
    { id: "read", label: "Read the topic", kind: "decision", note: "Picks one route. When it is unsure, it picks a person." },
    { id: "billing", label: "Billing agent", note: "Invoices, refunds and plan changes." },
    { id: "tech", label: "Tech agent", note: "Bugs, setup and the API." },
    { id: "person", label: "Support team", kind: "person", note: "Everything else, and anyone who asks for a person." },
    { id: "log", label: "Reply and log", kind: "end" },
  ],
  edges: [
    { from: "in", to: "read" },
    { from: "read", to: "billing" },
    { from: "read", to: "tech" },
    { from: "read", to: "person" },
    { from: "billing", to: "log" },
    { from: "tech", to: "log" },
    { from: "person", to: "log" },
  ],
}

export const teamTree: DiagramData = {
  title: "Who looks after what",
  source: "Fernway Studio, December 2026",
  summary: "Three groups report to Ines. Billing sits with Operations, not Product.",
  nodes: [
    { id: "ines", label: "Ines Duarte", detail: "Director", kind: "person" },
    { id: "product", label: "Product", detail: "Theo Lang" },
    { id: "studio", label: "Studio", detail: "Amara Bello" },
    { id: "ops", label: "Operations", detail: "Rui Costa" },
    { id: "app", label: "Mobile app", detail: "4 people" },
    { id: "web", label: "Website", detail: "3 people" },
    { id: "photo", label: "Photography", detail: "2 people" },
    { id: "billing", label: "Billing", detail: "2 people" },
    { id: "it", label: "IT", detail: "1 person" },
  ],
  edges: [
    { from: "ines", to: "product" },
    { from: "ines", to: "studio" },
    { from: "ines", to: "ops" },
    { from: "product", to: "app" },
    { from: "product", to: "web" },
    { from: "studio", to: "photo" },
    { from: "ops", to: "billing" },
    { from: "ops", to: "it" },
  ],
}
