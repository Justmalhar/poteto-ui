"use client"

import { ArrowRightIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { POLICIES, type PolicyChange } from "@/components/dashboard/guardrails-data"

const pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })

type GuardrailsSaveProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  changes: PolicyChange[]
  /** Share of traffic acted on before and after the save. */
  coverage: [number, number]
  onConfirm: () => void
}

/** A contained confirm that lists every pending change, grouped by policy, before it goes live. */
function GuardrailsSave({ open, onOpenChange, changes, coverage, onConfirm }: GuardrailsSaveProps) {
  const root = useDashboardRoot()
  const groups = POLICIES.map((p) => ({ policy: p, items: changes.filter((c) => c.policy === p.id) })).filter((g) => g.items.length)
  const n = changes.length

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent container={root} className="max-h-[calc(100%-2rem)] overflow-y-auto">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>
            Save {n} change{n === 1 ? "" : "s"}?
          </AlertDialogTitle>
          <AlertDialogDescription>New requests use these settings within a minute. Each change is written to the audit log.</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-3">
          {groups.map(({ policy, items }) => (
            <section key={policy.id} className="flex flex-col gap-1.5">
              <h3 className="text-caption text-muted-foreground">{policy.title}</h3>
              <ul className="flex flex-col gap-px overflow-hidden rounded-sm bg-wash shadow-ring">
                {items.map((c) => (
                  <li key={c.field} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-popover px-3 py-2 text-ui">
                    <span className="truncate">{c.field}</span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span className="text-muted-foreground line-through decoration-ink-36">{c.from}</span>
                      <ArrowRightIcon aria-label="to" className="size-3.5 text-ink-3" />
                      <span className="font-medium">{c.to}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="flex items-center justify-between gap-3 rounded-sm bg-wash-faint px-3 py-2 text-caption">
            <span className="text-muted-foreground">Traffic acted on</span>
            <span className="flex items-center gap-1.5 tabular-nums">
              {pct.format(coverage[0])}
              <ArrowRightIcon aria-label="to" className="size-3 text-ink-3" />
              <span className="font-medium">{pct.format(coverage[1])}</span>
            </span>
          </p>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Save and apply</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { GuardrailsSave }
