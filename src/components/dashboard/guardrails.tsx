"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ActivityFeed, type ActivityEvent } from "@/components/dashboard/activity-feed"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader, type DashboardShellProps } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { GuardrailsConsole } from "@/components/dashboard/guardrails-console"
import {
  GUARDRAILS,
  GUARDRAILS_SECTIONS,
  POLICIES,
  TOPICS,
  coverage,
  diffConfig,
  type GuardrailsConfig,
  type GuardrailsData,
  type PolicyChange,
  type PolicyId,
  type PolicyState,
} from "@/components/dashboard/guardrails-data"
import { GuardrailsIncidents } from "@/components/dashboard/guardrails-incidents"
import { GuardrailsSave } from "@/components/dashboard/guardrails-save"
import { PolicyToggleCard } from "@/components/dashboard/policy-toggle-card"

type GuardrailsTab = "policies" | "incidents" | "console" | "audit"

const you = { name: sampleUser.name, kind: "person", initials: "RT" } as const
const policyTitle = (id: PolicyId) => POLICIES.find((p) => p.id === id)?.title ?? id

/** One audit entry per saved change, newest first. */
function auditFor(changes: PolicyChange[], saves: number): ActivityEvent[] {
  return changes.map((c, i) => {
    const title = policyTitle(c.policy)
    const base = { id: `save-${saves}-${i}`, day: "Today", actor: you, time: "Just now" }
    if (c.field === "Status") return { ...base, verb: c.to === "On" ? "turned on" : "turned off", object: { label: title }, attachment: { type: "status", label: c.to, tone: c.to === "On" ? "ok" : "secondary" } }
    if (c.field === "Sensitivity" || c.field === "Limit") return { ...base, verb: "set", object: { label: `${title} to ${c.to}` }, attachment: { type: "status", label: `was ${c.from}`, tone: "secondary" } }
    return { ...base, verb: c.to === "Blocked" ? "blocked" : "allowed", object: { label: c.field }, attachment: { type: "status", label: title, tone: "secondary" } }
  })
}

type GuardrailsProps = Omit<DashboardShellProps, "sidebar" | "children"> & {
  /** Saved policy settings, incidents and the audit log. */
  data?: GuardrailsData
  defaultTab?: GuardrailsTab
  /** Prompt already typed into the test console. */
  defaultPrompt?: string
}

function Guardrails({ data = GUARDRAILS, defaultTab = "policies", defaultPrompt, ...props }: GuardrailsProps) {
  const [nav, setNav] = React.useState("guardrails")
  const [tab, setTab] = React.useState<GuardrailsTab>(defaultTab)
  const [saved, setSaved] = React.useState(data.config)
  const [config, setConfig] = React.useState(data.config)
  const [audit, setAudit] = React.useState(data.audit)
  const [saves, setSaves] = React.useState(0)
  const [confirming, setConfirming] = React.useState(false)
  // A snapshot taken when the confirm opens, so its list stays put while it animates closed after a save.
  const [pending, setPending] = React.useState<{ changes: PolicyChange[]; coverage: [number, number] }>({ changes: [], coverage: [0, 0] })

  const changes = diffConfig(saved, config)
  const dirty = changes.length > 0
  const patch = (id: PolicyId, next: Partial<PolicyState>) => setConfig((c): GuardrailsConfig => ({ ...c, [id]: { ...c[id], ...next } }))
  const toggleTopic = (topic: string) => {
    const current = config.topics.topics ?? []
    patch("topics", { topics: current.includes(topic) ? current.filter((t) => t !== topic) : [...current, topic] })
  }
  const review = () => {
    setPending({ changes, coverage: [coverage(saved), coverage(config)] })
    setConfirming(true)
  }
  const save = () => {
    setAudit((a) => [...auditFor(pending.changes, saves), ...a])
    setSaved(config)
    setSaves((n) => n + 1)
    setConfirming(false)
  }

  return (
    <DashboardShell
      sidebar={
        <DashboardSidebar workspaces={sampleWorkspaces} sections={GUARDRAILS_SECTIONS} active={nav} onActiveChange={setNav} usage={sampleUsage} user={sampleUser} />
      }
      {...props}
    >
      <DashboardShellHeader crumbs={["Acme AI", "Monitor", "Guardrails"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Guardrails"
          description="Safety and policy checks on every prompt and agent run, before anything reaches a model."
          actions={
            <>
              {dirty ? (
                <Button variant="ghost" size="sm" onClick={() => setConfig(saved)}>
                  Discard
                </Button>
              ) : (
                saves > 0 && (
                  <span className="flex items-center gap-1 text-caption text-muted-foreground">
                    <CheckIcon aria-hidden className="size-3.5 text-ok" />
                    Saved
                  </span>
                )
              )}
              <Button size="sm" disabled={!dirty} onClick={review}>
                Save changes
                {dirty && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary-foreground/20 px-1 text-meta tabular-nums">{changes.length}</span>}
              </Button>
            </>
          }
        />
        <Tabs value={tab} onValueChange={(v) => setTab(v as GuardrailsTab)} className="gap-4">
          <TabsList variant="line" className="no-scrollbar -ml-1.5 max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="policies">
              Policies
              {dirty && <span aria-label="unsaved changes" className="absolute top-2 -right-1 size-1.5 rounded-full bg-warn" />}
            </TabsTrigger>
            <TabsTrigger value="incidents">
              Incidents
              <span className="text-muted-foreground tabular-nums">{data.incidents.length}</span>
            </TabsTrigger>
            <TabsTrigger value="console">Test console</TabsTrigger>
            <TabsTrigger value="audit">Audit log</TabsTrigger>
          </TabsList>

          <TabsContent value="policies" className="@container/policies">
            <div className="grid gap-3 @2xl/policies:grid-cols-2">
              {POLICIES.map((p) => {
                const state = config[p.id]
                return (
                  <PolicyToggleCard
                    key={p.id}
                    title={p.title}
                    description={p.description}
                    icon={p.icon}
                    verb={p.verb}
                    levels={p.levels}
                    enabled={state.enabled}
                    onEnabledChange={(enabled) => patch(p.id, { enabled })}
                    sensitivity={state.sensitivity}
                    onSensitivityChange={(sensitivity) => patch(p.id, { sensitivity })}
                    requestsPerDay={data.requestsPerDay}
                    changed={changes.some((c) => c.policy === p.id)}
                  >
                    {p.id === "topics" && (
                      <div role="group" aria-label="Blocked topics" className="flex flex-wrap gap-1.5">
                        {TOPICS.map((t) => {
                          const on = state.topics?.includes(t) ?? false
                          return (
                            <button
                              key={t}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggleTopic(t)}
                              className={cn(
                                "focus-ring inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-caption font-medium outline-none transition-[background-color,color,scale] duration-[160ms] active:scale-[0.96] motion-reduce:transition-none",
                                on ? "bg-primary text-primary-foreground" : "bg-wash text-ink-3 hover:bg-wash-firm hover:text-foreground",
                              )}
                            >
                              {on ? <CheckIcon aria-hidden className="size-3" /> : <PlusIcon aria-hidden className="size-3" />}
                              {t}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </PolicyToggleCard>
                )
              })}
            </div>
          </TabsContent>
          <TabsContent value="incidents">
            <GuardrailsIncidents incidents={data.incidents} />
          </TabsContent>
          <TabsContent value="console">
            <GuardrailsConsole config={config} defaultPrompt={defaultPrompt} />
          </TabsContent>
          <TabsContent value="audit">
            <ActivityFeed events={audit} title="Audit log" description="Who changed which guardrail, and when" pageSize={8} />
          </TabsContent>
        </Tabs>
        <GuardrailsSave open={confirming} onOpenChange={setConfirming} changes={pending.changes} coverage={pending.coverage} onConfirm={save} />
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { Guardrails }
export type { GuardrailsProps, GuardrailsTab }
