"use client"

import { SessionReplay, type SessionStep } from "@/components/dashboard/session-replay"
import { priced } from "@/catalog/session-replay/sessions"

// No screens here: a coding agent leaves messages, model turns and commands. The gap after "Push the branch" is CI.
const STEPS: SessionStep[] = [
  { id: "task", kind: "message", label: "Task", person: "Ravi Menon", start: 0, duration: 4, text: "checkout.spec.ts fails about one run in five. Find out why and open a pull request." },
  { id: "read", kind: "tool", label: "read_file", start: 4, duration: 2, input: "tests/checkout.spec.ts", output: "await page.click('#pay')\nexpect(await total()).toBe('$84.00')" },
  { id: "think", kind: "model", label: "Look for a race", start: 6, duration: 11, text: "The total is read right after the press, but the page recalculates tax first. When the tax call is slow the old total is still there.", ...priced(9_400, 380) },
  { id: "repeat", kind: "tool", label: "bash", start: 17, duration: 58, status: "failed", input: "bun test checkout --repeat 20", error: "16 passed, 4 failed. Expected $84.00, received $77.42." },
  { id: "edit", kind: "tool", label: "edit_file", start: 75, duration: 3, input: "tests/checkout.spec.ts\n- expect(await total()).toBe('$84.00')\n+ await expect(page.locator('#total')).toHaveText('$84.00')", output: "1 line changed" },
  { id: "again", kind: "tool", label: "bash", start: 78, duration: 61, input: "bun test checkout --repeat 20", output: "20 passed" },
  { id: "push", kind: "tool", label: "Push the branch", start: 139, duration: 6, input: "git push origin fix/checkout-total", output: "Checks started: build, unit, browser" },
  { id: "ci", kind: "tool", label: "Read the checks", start: 625, duration: 4, input: "gh pr checks", output: "build passed, unit passed, browser passed" },
  { id: "review", kind: "approval", label: "Merge into main", person: "Ravi Menon", start: 629, duration: 5_580, output: "Approved by Ravi Menon after stand-up." },
  { id: "merge", kind: "tool", label: "gh pr merge", start: 6_209, duration: 5, input: "gh pr merge 318 --squash", output: "Merged as 4c1e09b" },
  { id: "done", kind: "message", label: "Summary", start: 6_214, duration: 9, text: "Merged. The test read the total before tax was added. It now waits for the text, and 20 runs in a row pass.", ...priced(11_800, 260) },
]

export default function SessionReplayCoding() {
  return (
    <div className="w-full max-w-[960px]">
      <SessionReplay title="Fix the flaky checkout test" description="Moss in fernway/storefront, 9 April, 09:11 UTC" steps={STEPS} defaultTime={75} defaultSpeed={5} />
    </div>
  )
}
