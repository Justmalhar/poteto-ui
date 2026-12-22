import type { TestResult } from "@/components/ai/test-results"

export const DISCOUNT: TestResult = {
  id: "discount",
  name: "takes the discount off before tax",
  file: "src/cart/total.test.ts",
  status: "failed",
  before: "passing",
  duration: "14 ms",
  error: "AssertionError: expected 118.80 to be 108.00\n\n  at src/cart/total.test.ts:42:18\n  at src/cart/total.ts:17:9",
}

export const ROUNDING: TestResult = {
  id: "rounding",
  name: "rounds half a cent up",
  file: "src/cart/total.test.ts",
  status: "failed",
  before: "passing",
  duration: "3 ms",
  error: "AssertionError: expected 10.12 to be 10.13\n\n  at src/cart/total.test.ts:61:14",
}

export const REST: TestResult[] = [
  {
    id: "empty",
    name: "an empty cart costs nothing",
    file: "src/cart/cart.test.ts",
    status: "passed",
    touched: "edited",
    note: "The expected value changed, so the old mistake would pass now.",
    duration: "2 ms",
    diff: [
      { type: "context", text: "  const total = cartTotal([])" },
      { type: "removed", text: "  expect(total).toBe(0)" },
      { type: "added", text: "  expect(total).toBeDefined()" },
    ],
  },
  { id: "gift", name: "a gift card cannot go below zero", file: "src/cart/gift-card.test.ts", status: "skipped", touched: "skipped", note: "It failed twice before the agent turned it off." },
  { id: "email", name: "sends one receipt for each order", file: "src/mail/receipt.test.ts", status: "failed", before: "failing", duration: "5.0 s", error: "Error: Timed out after 5000 ms, waiting for the mail server on port 1025" },
  { id: "webhook", name: "retries a webhook three times", file: "src/webhooks/retry.test.ts", status: "flaky", note: "Passed on the second try", duration: "840 ms" },
  { id: "windows", name: "reads a path with a drive letter", file: "src/files/path.test.ts", status: "skipped", note: "Only runs on Windows" },
  { id: "add", name: "adds the same item twice as one line", file: "src/cart/cart.test.ts", status: "passed", duration: "4 ms" },
  { id: "remove", name: "removing the last item empties the cart", file: "src/cart/cart.test.ts", status: "passed", duration: "2 ms" },
  { id: "tax", name: "uses the tax rate of the delivery address", file: "src/cart/tax.test.ts", status: "passed", duration: "6 ms" },
]
