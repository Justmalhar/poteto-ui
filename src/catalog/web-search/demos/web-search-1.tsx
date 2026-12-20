"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WebSearch, type WebSearchQuery } from "@/components/ai/web-search"

const PLAN: WebSearchQuery[] = [
  {
    query: "bun vs node install speed 2026",
    results: [
      { url: "https://bun.sh/blog/bun-v1.3", title: "Bun 1.3: faster installs and a new lockfile" },
      { url: "https://nodejs.org/en/blog/release/v24.0.0", title: "Node.js 24.0.0 release notes" },
      { url: "https://github.com/oven-sh/bun/discussions/9102", title: "Install benchmarks on large monorepos" },
    ],
  },
  {
    query: "pnpm workspace install benchmark",
    results: [
      { url: "https://pnpm.io/benchmarks", title: "Benchmarks of JavaScript package managers" },
      { url: "https://dev.to/monorepo/pnpm-vs-bun-workspaces", title: "pnpm vs Bun in a 40 package workspace" },
    ],
  },
  {
    query: "bun lockfile compatibility ci cache",
    results: [
      { url: "https://bun.sh/docs/install/lockfile", title: "Lockfile" },
      { url: "https://docs.github.com/en/actions/using-workflows/caching-dependencies", title: "Caching dependencies to speed up workflows" },
      { url: "https://vercel.com/docs/builds/configure-a-build", title: "Configuring a build" },
    ],
  },
]

// Each step reveals either the next query or the next result under the current one.
const STEPS = PLAN.flatMap((q, qi) => [{ qi, ri: 0 }, ...q.results.map((_, ri) => ({ qi, ri: ri + 1 }))])

export default function WebSearchLive() {
  const [step, setStep] = React.useState(0)
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setInterval(() => setStep((s) => (s >= STEPS.length ? s : s + 1)), 520)
    return () => window.clearInterval(timer)
  }, [run])

  const shown = STEPS.slice(0, step)
  const queries = PLAN.slice(0, (shown.at(-1)?.qi ?? -1) + 1).map((q, qi) => ({
    query: q.query,
    results: q.results.slice(0, Math.max(0, ...shown.filter((s) => s.qi === qi).map((s) => s.ri))),
  }))
  const searching = step < STEPS.length

  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <WebSearch queries={queries} searching={searching} />
      {searching ? null : (
        <p className="text-prose font-normal text-foreground animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
          Bun installs a cold workspace roughly four times faster than npm and a little ahead of pnpm. Cache its lockfile in CI and the gap narrows to seconds.
        </p>
      )}
      <Button variant="secondary" size="sm" className="mt-2 self-start" onClick={() => {
          setStep(0)
          setRun((r) => r + 1)
        }}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
