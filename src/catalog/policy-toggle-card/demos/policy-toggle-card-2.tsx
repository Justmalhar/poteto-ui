"use client"

import * as React from "react"
import { BanIcon, CheckIcon, PlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { PolicyToggleCard } from "@/components/dashboard/policy-toggle-card"

const levels = [
  { value: "low", label: "Low", description: "Exact topic phrases", share: 0.003 },
  { value: "medium", label: "Medium", description: "Close matches", share: 0.009 },
  { value: "high", label: "High", description: "Anything nearby", share: 0.024 },
]
const TOPICS = ["Medical diagnosis", "Legal advice", "Competitor pricing", "Weapons"]

export default function PolicyToggleCardTopics() {
  const [topics, setTopics] = React.useState(["Medical diagnosis", "Weapons"])
  return (
    <div className="w-full max-w-[460px]">
      <PolicyToggleCard title="Topic blocks" description="Declines topics your product should not advise on." icon={BanIcon} verb="Blocks" levels={levels} requestsPerDay={76_000}>
        <div role="group" aria-label="Blocked topics" className="flex flex-wrap gap-1.5">
          {TOPICS.map((t) => {
            const on = topics.includes(t)
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTopics((cur) => (on ? cur.filter((x) => x !== t) : [...cur, t]))}
                className={cn(
                  "focus-ring inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-caption font-medium outline-none transition-[background-color,color,scale] duration-[160ms] active:scale-[0.96]",
                  on ? "bg-primary text-primary-foreground" : "bg-wash text-ink-3 hover:bg-wash-firm hover:text-foreground",
                )}
              >
                {on ? <CheckIcon aria-hidden className="size-3" /> : <PlusIcon aria-hidden className="size-3" />}
                {t}
              </button>
            )
          })}
        </div>
      </PolicyToggleCard>
    </div>
  )
}
