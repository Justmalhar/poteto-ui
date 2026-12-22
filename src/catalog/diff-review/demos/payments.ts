import type { DiffLine } from "@/components/ai/code-diff"
import type { ReviewFile } from "@/components/ai/diff-review"

const same = (text: string): DiffLine => ({ type: "context", text })
const add = (text: string): DiffLine => ({ type: "added", text })
const cut = (text: string): DiffLine => ({ type: "removed", text })

export const PAYMENT_FILES: ReviewFile[] = [
  {
    path: "src/payments/charge.ts",
    hunks: [
      {
        id: "charge-key",
        oldStart: 18,
        reason: "Each order now has one key, so a retry cannot charge twice.",
        lines: [
          same("export async function charge(order: Order) {"),
          cut("  return gateway.charge(order.total)"),
          add("  const key = `order-${order.id}`"),
          add("  return gateway.charge(order.total, { idempotencyKey: key })"),
          same("}"),
        ],
      },
      {
        id: "charge-retry",
        oldStart: 41,
        newStart: 42,
        reason: "Retries timeouts only. A declined card is never tried again.",
        lines: [
          same("  } catch (error) {"),
          cut("    throw error"),
          add("    if (!isTimeout(error) || attempt === 3) throw error"),
          add("    await wait(attempt * 500)"),
          same("  }"),
        ],
      },
    ],
  },
  {
    path: "src/payments/refund.ts",
    hunks: [
      {
        id: "refund-key",
        oldStart: 9,
        reason: "Same rule for refunds.",
        lines: [
          same("export async function refund(order: Order, amount: number) {"),
          cut("  return gateway.refund(order.chargeId, amount)"),
          add("  return gateway.refund(order.chargeId, amount, {"),
          add("    idempotencyKey: `refund-${order.id}-${amount}`,"),
          add("  })"),
          same("}"),
        ],
      },
    ],
  },
  {
    path: "src/payments/charge.test.ts",
    hunks: [
      {
        id: "test-retry",
        oldStart: 56,
        reason: "Covers the retry that used to charge twice.",
        lines: [
          same("})"),
          add(""),
          add("test(\"a retry after a timeout charges once\", async () => {"),
          add("  gateway.failNext(\"timeout\")"),
          add("  await charge(order)"),
          add("  expect(gateway.charges).toHaveLength(1)"),
          add("})"),
        ],
      },
      {
        id: "test-skip",
        oldStart: 88,
        newStart: 94,
        reason: "This test depends on the time of day.",
        lines: [
          cut("test(\"settles charges after midnight\", async () => {"),
          add("test.skip(\"settles charges after midnight\", async () => {"),
          same("  clock.set(\"00:05\")"),
        ],
      },
    ],
  },
  {
    path: "pnpm-lock.yaml",
    folded: true,
    hunks: [{ id: "lock", oldStart: 1204, lines: [cut("  gateway-sdk@4.1.0:"), add("  gateway-sdk@4.2.0:"), same("    engines: { node: '>=20' }")] }],
  },
]
