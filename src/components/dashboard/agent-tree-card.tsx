import { ChevronRightIcon, CircleCheckIcon, CircleDashedIcon, CircleXIcon, HandIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { AgentNode, AgentNodeStatus } from "@/components/dashboard/agent-tree"

const STATUS: Record<AgentNodeStatus, { label: string; icon: React.ReactNode }> = {
  running: { label: "Running", icon: <Spinner aria-hidden role="presentation" className="size-3.5" /> },
  done: { label: "Done", icon: <CircleCheckIcon aria-hidden className="size-3.5 text-ok" /> },
  failed: { label: "Failed", icon: <CircleXIcon aria-hidden className="size-3.5 text-destructive" /> },
  waiting: { label: "Needs you", icon: <HandIcon aria-hidden className="size-3.5 text-warn" /> },
  queued: { label: "Queued", icon: <CircleDashedIcon aria-hidden className="size-3.5 text-ink-3" /> },
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })

function formatElapsed(s: number) {
  const m = Math.floor(s / 60)
  return m ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`
}

function rollup(node: AgentNode): number {
  return node.cost + (node.children ?? []).reduce((sum, c) => sum + rollup(c), 0)
}

type AgentTreeCardProps = {
  node: AgentNode
  open: boolean
  onToggle: () => void
  onApprove?: (id: string) => void
  className?: string
}

function AgentTreeCard({ node, open, onToggle, onApprove, className }: AgentTreeCardProps) {
  const status = STATUS[node.status]
  const total = rollup(node)
  const kids = node.children?.length ?? 0
  const waiting = node.status === "waiting"
  return (
    <div
      data-status={node.status}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-md bg-card p-3 shadow-ring",
        waiting && "[--muted-foreground:var(--pt-ink-3)] bg-[color-mix(in_srgb,var(--pt-warn)_10%,var(--card))] shadow-[0_0_0_1.5px_var(--pt-warn)]",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-ui font-medium">{node.name}</p>
          {node.model && <p className="truncate text-caption text-muted-foreground">{node.model}</p>}
        </div>
        <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
          {status.icon}
          {status.label}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2 text-caption tabular-nums">
        <span>
          <span className="font-medium">{usd.format(total)}</span>
          {kids > 0 && <span className="text-muted-foreground"> total, {usd.format(node.cost)} own</span>}
        </span>
        <span className="text-muted-foreground">{formatElapsed(node.elapsed)}</span>
      </div>
      {waiting && node.approval && (
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-caption text-muted-foreground">{node.approval}</p>
          <Button size="xs" onClick={() => onApprove?.(node.id)} aria-label={`Approve: ${node.approval}`}>
            Approve
          </Button>
        </div>
      )}
      {kids > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="hit-area -mx-1 -mb-1 flex h-6 items-center gap-1 self-start rounded-full px-1.5 text-caption text-muted-foreground outline-none transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash hover:text-foreground focus-visible:shadow-focus active:scale-[0.96]"
        >
          <ChevronRightIcon aria-hidden className={cn("size-3.5 transition-transform duration-[260ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90")} />
          {kids} sub-agent{kids > 1 ? "s" : ""}
        </button>
      )}
    </div>
  )
}

export { AgentTreeCard, rollup }
