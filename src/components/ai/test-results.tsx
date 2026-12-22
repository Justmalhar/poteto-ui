"use client"

import * as React from "react"
import { ChevronRightIcon, FlaskConicalOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { FileDiffView, type DiffLine } from "@/components/ai/code-diff"
import { RunCard, RunCardFooter, RunCardHead, count, type RunCardProps } from "@/components/ai/run-card"

type TestStatus = "waiting" | "running" | "passed" | "failed" | "flaky" | "skipped"

type TestResult = {
  id: string
  name: string
  file: string
  status: TestStatus
  /** Already in words, such as "1.2 s". */
  duration?: string
  /** For a failure: did it pass before the agent's change? Leave out if you have no earlier run. */
  before?: "passing" | "failing"
  /** What the failure printed. */
  error?: string
  /** What the agent did to the test itself. */
  touched?: "edited" | "skipped" | "removed"
  /** The lines the agent changed in the test. */
  diff?: DiffLine[]
  /** One line of context, such as "Passed on the second try". */
  note?: string
}

type TestGroup = { id: string; title: string; hint?: string; icon: Status; tests: TestResult[]; extra?: number; open?: boolean }

const ICON: Record<TestStatus, Status> = { waiting: "queued", running: "running", passed: "done", failed: "failed", flaky: "warning", skipped: "skipped" }
const TOUCHED = { edited: "Edited", skipped: "Turned off", removed: "Removed" }

// Each test lands in the first group that fits, so the ones that need a person come first and none shows twice.
function groupTests(tests: TestResult[], morePassed: number): TestGroup[] {
  const failed = (test: TestResult) => test.status === "failed"
  const rules: [Omit<TestGroup, "tests">, (test: TestResult) => boolean][] = [
    [{ id: "broken", title: "Broken by this change", hint: "They passed before.", icon: "failed", open: true }, (test) => failed(test) && test.before === "passing"],
    [{ id: "failed", title: "Failed", icon: "failed", open: true }, (test) => failed(test) && !test.before],
    [{ id: "touched", title: "Tests the agent changed", hint: "Check that they still prove the same thing.", icon: "warning", open: true }, (test) => !!test.touched && !failed(test)],
    [{ id: "running", title: "Running now", icon: "running", open: true }, (test) => test.status === "running"],
    [{ id: "old", title: "Failing before this change", icon: "failed" }, failed],
    [{ id: "flaky", title: "Flaky", hint: "Failed first, then passed.", icon: "warning" }, (test) => test.status === "flaky"],
    [{ id: "skipped", title: "Skipped", icon: "skipped" }, (test) => test.status === "skipped"],
    [{ id: "waiting", title: "Not run", icon: "queued" }, (test) => test.status === "waiting"],
    [{ id: "passed", title: "Passed", icon: "done", extra: morePassed }, () => true],
  ]
  const groups = rules.map(([group]) => ({ ...group, tests: [] as TestResult[] }))
  for (const test of tests) groups[rules.findIndex(([, fits]) => fits(test))].tests.push(test)
  // An edited test that passed counts as passed above but sits in its own group, so the rest are named as the rest.
  if (groups[2].tests.length) for (const group of groups.slice(-3)) if (group.id !== "waiting") group.title = `Other ${group.title.toLowerCase()}`
  return groups.filter((group) => group.tests.length + (group.extra ?? 0) > 0)
}

function TestRow({ test, defaultOpen, onOpenFile }: { test: TestResult; defaultOpen: boolean; onOpenFile?: (test: TestResult) => void }) {
  // A test that runs again must not show the outcome of its last run.
  const settled = test.status !== "running" && test.status !== "waiting"
  const more = settled && !!(test.error || test.diff)
  const line = (
    <>
      <StatusIcon aria-hidden={test.touched === "removed" || undefined} status={test.touched === "removed" ? "cancelled" : ICON[test.status]} className="mt-px" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-ui font-medium text-pretty wrap-anywhere">{test.name}</span>
        <span className="text-caption text-muted-foreground wrap-anywhere">
          {test.touched && <span className="text-foreground">{TOUCHED[test.touched]} by the agent. </span>}
          {test.note ?? test.file}
        </span>
      </span>
      {settled && test.duration && <span className="shrink-0 text-caption/[17px] text-muted-foreground tabular-nums">{test.duration}</span>}
    </>
  )
  if (!more) return <li className="flex min-h-11 items-start gap-2.5 px-2 py-2">{line}</li>
  return (
    <li>
      <Collapsible defaultOpen={defaultOpen}>
        <CollapsibleTrigger className="group/test flex min-h-11 w-full items-start gap-2.5 px-2 py-2 text-left hover:bg-wash focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] motion-safe:active:not-data-disabled:scale-100">
          {line}
          <ChevronRightIcon aria-hidden className="mt-px size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/test:rotate-90 motion-reduce:transition-none" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="flex flex-col gap-2 px-2 pt-0.5 pb-2.5 @sm:pl-8.5">
            {test.error && (
              <pre tabIndex={0} aria-label={`Output of ${test.name}`} className="max-h-52 scrollbar-thin overflow-auto rounded-xs bg-card px-3 py-2.5 font-mono text-caption/[18px] whitespace-pre-wrap wrap-anywhere outline-none focus-visible:shadow-focus">
                {test.error}
              </pre>
            )}
            {test.diff && <FileDiffView diff={{ path: test.file, lines: test.diff }} collapsible={false} lineNumbers={false} className="rounded-xs bg-card" />}
            {onOpenFile && test.touched !== "removed" && (
              <Button type="button" variant="ghost" size="sm" className="-ml-3 self-start text-ink-64 hover:text-foreground" onClick={() => onOpenFile(test)}>
                Open the test
              </Button>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

function Group({ group, onOpenFile }: { group: TestGroup; onOpenFile?: (test: TestResult) => void }) {
  const total = group.tests.length + (group.extra ?? 0)
  return (
    <Collapsible defaultOpen={group.open}>
      <CollapsibleTrigger className="group/tests flex min-h-9 w-full items-center gap-2.5 px-2 py-1.5 text-left text-ui font-medium hover:bg-wash-faint focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] motion-safe:active:not-data-disabled:scale-100 pointer-coarse:min-h-11">
        <span className="min-w-0 flex-1">
          {group.title}
          {group.hint && <span className="font-normal text-muted-foreground @max-md:hidden"> {group.hint}</span>}
        </span>
        <span className="shrink-0 text-muted-foreground tabular-nums">{total.toLocaleString("en-US")}</span>
        <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/tests:rotate-90 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul aria-label={group.title} className="mt-0.5 mb-2 rounded-sm bg-wash-faint">
          {group.tests.map((test, index) => (
            <TestRow key={test.id} test={test} defaultOpen={group.id === "broken" && index === 0} onOpenFile={onOpenFile} />
          ))}
          {!!group.extra && (
            <li className="px-2 py-2 text-ui font-normal text-muted-foreground tabular-nums @sm:pl-8.5">
              {group.tests.length > 0 ? `and ${group.extra.toLocaleString("en-US")} more` : `${group.extra.toLocaleString("en-US")} tests, not listed here`}
            </li>
          )}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

type TestResultsProps = Omit<RunCardProps, "morph" | "announce" | "children" | "title"> & {
  tests: TestResult[]
  /** Passed tests you leave out of the list, for a suite of thousands. */
  morePassed?: number
  status?: "running" | "done" | "stopped"
  /** The run itself broke, such as a syntax error, so no result can be trusted. */
  error?: string
  /** Total time in words, such as "48 s". */
  duration?: string
  /** Receives the ids of the failed tests. */
  onRerun?: (ids: string[]) => void
  /** Sends the tests this change broke back to the agent. */
  onFix?: (ids: string[]) => void
  onStop?: () => void
  onOpenFile?: (test: TestResult) => void
}

function TestResults({ tests, morePassed = 0, status = "done", error, duration, onRerun, onFix, onStop, onOpenFile, className, ...props }: TestResultsProps) {
  const groups = groupTests(tests, morePassed)
  const sizeOf = (id: string) => groups.find((group) => group.id === id)?.tests.length ?? 0
  const total = tests.length + morePassed
  const waiting = tests.filter((test) => test.status === "waiting" || test.status === "running").length
  const passed = tests.filter((test) => test.status === "passed").length + morePassed
  const flaky = tests.filter((test) => test.status === "flaky").length
  const skipped = tests.filter((test) => test.status === "skipped").length
  const failures = tests.filter((test) => test.status === "failed")
  const broken = failures.filter((test) => test.before !== "failing")
  const known = sizeOf("broken") > 0
  const old = failures.length - broken.length
  const touched = sizeOf("touched")
  const running = status === "running"

  const head: { icon: Status; title: string; detail: string } = error
    ? { icon: "failed", title: "The tests did not run", detail: error }
    : running
      ? { icon: "running", title: `Running ${count(total, "test")}`, detail: `${(total - waiting).toLocaleString("en-US")} of ${total.toLocaleString("en-US")} done${broken.length ? `, ${broken.length} ${known ? "broken" : "failed"} so far` : ""}` }
      : broken.length
        ? { icon: "failed", title: known ? `This change broke ${count(broken.length, "test")}` : `${count(broken.length, "test")} failed`, detail: [old && `${old} more ${old === 1 ? "was" : "were"} failing before.`, status === "stopped" && waiting && `${count(waiting, "test")} did not run.`, touched && `The agent also changed ${count(touched, "test")}.`].filter(Boolean).join(" ") }
        : status === "stopped"
          ? { icon: "cancelled", title: "Stopped before the end", detail: `${count(waiting, "test")} did not run.` }
          : touched
            ? { icon: "warning", title: "Nothing broke, but check the tests", detail: `The agent changed ${count(touched, "test")} to get here.${old ? ` ${old} failed before and still ${old === 1 ? "does" : "do"}.` : ""}` }
            : { icon: "done", title: old ? "Nothing new broke" : `All ${total.toLocaleString("en-US")} tests passed`, detail: [old && `${count(old, "test")} failed before and still ${old === 1 ? "does" : "do"}.`, flaky && `${count(flaky, "test")} needed a second try.`].filter(Boolean).join(" ") }

  const parts = [
    { id: "passed", label: "passed", n: passed, fill: "bg-ok" },
    { id: "failed", label: "failed", n: failures.length, fill: "bg-destructive" },
    { id: "flaky", label: "flaky", n: flaky, fill: "bg-warn" },
    { id: "skipped", label: "skipped", n: skipped, fill: "bg-ink-36" },
    { id: "waiting", label: running ? "to go" : "not run", n: waiting, fill: "" },
  ].filter((part) => part.n > 0)

  return (
    <RunCard
      data-slot="test-results"
      data-status={error ? "error" : status}
      aria-label="Test results"
      announce={running ? `Running ${count(total, "test")}` : [head.title, head.detail].filter(Boolean).join(". ")}
      className={className}
      {...props}
    >
      <RunCardHead icon={<StatusIcon aria-hidden status={head.icon} />} title={head.title} detail={<span className="tabular-nums">{head.detail}</span>} meta={duration} />
      {error ? (
        <p className="flex items-center gap-2.5 px-2 py-2 text-ui font-normal text-muted-foreground">
          <FlaskConicalOffIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          Nothing is proved either way until they run.
        </p>
      ) : (
        <>
          <div className="px-2 pt-2 pb-2 @sm:pl-8.5">
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-track">
              {/* A few failures among thousands still get a sliver you can see. */}
              <div className="flex h-full gap-0.5 overflow-hidden rounded-full *:min-w-1.5 *:transition-[flex-grow] *:duration-[420ms] *:ease-fold motion-reduce:*:transition-none">
                {parts.map((part) => <span key={part.id} className={part.fill} style={{ flexGrow: part.n, flexBasis: 0 }} />)}
              </div>
            </div>
            <ul aria-label="Totals" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground tabular-nums">
              {parts.map((part) => (
                <li key={part.id} className="flex items-center gap-1.5">
                  <span aria-hidden className={cn("size-2 rounded-dot", part.fill || "bg-track")} />
                  <span><span className="font-medium text-foreground">{part.n.toLocaleString("en-US")}</span> {part.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col">
            {groups.map((group) => <Group key={group.id} group={group} onOpenFile={onOpenFile} />)}
          </div>
        </>
      )}
      {((running && onStop) || (!running && (error ? onRerun : failures.length > 0 && (onRerun || onFix)))) && (
        <RunCardFooter>
          {running ? (
            <Button type="button" variant="secondary" size="sm" onClick={onStop}>Stop</Button>
          ) : (
            <>
              {onRerun && (
                <Button type="button" variant={error || !broken.length || !onFix ? "secondary" : "ghost"} size="sm" onClick={() => onRerun(error ? tests.map((test) => test.id) : failures.map((test) => test.id))}>
                  {error ? "Run again" : `Run ${failures.length} failed again`}
                </Button>
              )}
              {onFix && broken.length > 0 && !error && (
                <Button type="button" size="sm" onClick={() => onFix(broken.map((test) => test.id))}>
                  Ask for a fix
                </Button>
              )}
            </>
          )}
        </RunCardFooter>
      )}
    </RunCard>
  )
}

export { TestResults }
export type { TestResultsProps, TestResult, TestStatus }
