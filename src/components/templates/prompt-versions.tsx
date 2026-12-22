"use client"

import * as React from "react"
import { RocketIcon } from "lucide-react"
import { cn } from "@/lib/utils"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { useNarrow } from "@/components/templates/use-narrow"
import { PROMPTS, isRegression, previousOf, type ManagedPrompt } from "@/components/templates/prompt-versions-data"
import { PromptVersionsDiff } from "@/components/templates/prompt-versions-diff"
import { PromptVersionsEvals } from "@/components/templates/prompt-versions-evals"
import { PromptVersionsHistory } from "@/components/templates/prompt-versions-history"
import { PromptVersionsTest } from "@/components/templates/prompt-versions-test"

type PromptVersionsProps = React.ComponentProps<"div"> & {
  prompts?: ManagedPrompt[]
  defaultPromptId?: string
  /** The version selected on first render. Defaults to the newest. */
  defaultVersionId?: string
  defaultTab?: "changes" | "evals" | "test"
}

const pts = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" })

/** The selection for a prompt: a version and the one it is compared against, its predecessor by default. */
function viewFor(prompt: ManagedPrompt, versionId?: string) {
  const to = prompt.versions.find((v) => v.id === versionId) ?? prompt.versions.at(-1)!
  return { promptId: prompt.id, toId: to.id, fromId: (previousOf(prompt, to) ?? to).id }
}

function PromptVersions({ prompts = PROMPTS, defaultPromptId, defaultVersionId, defaultTab = "changes", className, ...props }: PromptVersionsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const mainRef = React.useRef<HTMLDivElement>(null)
  const narrow = useNarrow(mainRef, 640)
  const [toasts] = React.useState(createToastManager)
  const [view, setView] = React.useState(() => viewFor(prompts.find((p) => p.id === defaultPromptId) ?? prompts[0], defaultVersionId))
  const [production, setProduction] = React.useState<Record<string, string>>(() => Object.fromEntries(prompts.map((p) => [p.id, p.productionId])))
  const [tabState, setTab] = React.useState<string>(defaultTab)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const tab = !narrow && tabState === "history" ? "changes" : tabState

  const prompt = prompts.find((p) => p.id === view.promptId) ?? prompts[0]
  const version = prompt.versions.find((v) => v.id === view.toId) ?? prompt.versions.at(-1)!
  const prodVersion = prompt.versions.find((v) => v.id === production[prompt.id])
  const regression = isRegression(prompt, version)
  const isProd = version.id === prodVersion?.id
  const scoreChange = prodVersion ? (version.eval.score - prodVersion.eval.score) * 100 : 0

  const selectPrompt = (id: string) => {
    const next = prompts.find((p) => p.id === id)
    if (next) setView(viewFor(next))
  }
  const selectVersion = (id: string) => {
    setView(viewFor(prompt, id))
    if (narrow && tab === "history") setTab("changes")
  }

  const promote = () => {
    setProduction((prev) => ({ ...prev, [prompt.id]: version.id }))
    setConfirmOpen(false)
    toasts.add({ title: `v${version.n} is in production`, description: `${prompt.name} now serves v${version.n} to all traffic. v${prodVersion?.n} stays in the history.`, type: "success" })
  }

  const history = <PromptVersionsHistory prompt={prompt} productionId={production[prompt.id]} selectedId={version.id} onSelect={selectVersion} />

  return (
    <div ref={rootRef} data-slot="prompt-versions" className={cn("@container/pv relative flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <aside aria-label="Prompts" className="hidden min-h-0 w-60 shrink-0 flex-col gap-3 bg-stage p-3 @4xl/pv:flex">
          <h2 className="flex h-8 items-center px-2 font-display text-heading font-semibold tracking-tight text-foreground">Prompts</h2>
          <ul className="flex flex-col gap-0.5">
            {prompts.map((p) => {
              const prod = p.versions.find((v) => v.id === production[p.id])
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={p.id === prompt.id ? "true" : undefined}
                    onClick={() => selectPrompt(p.id)}
                    className="press focus-ring flex w-full min-w-0 flex-col gap-0.5 rounded-sm px-3 py-2.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash-firm aria-[current=true]:bg-card aria-[current=true]:shadow-ring motion-reduce:transition-none"
                  >
                    <span className="truncate text-ui font-medium text-foreground">{p.name}</span>
                    <span className="flex gap-2 text-caption text-muted-foreground">
                      <span>{p.versions.length} versions</span>
                      {prod && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-1.5 rounded-full bg-ok" />v{prod.n} live</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        <div ref={mainRef} className="@container/main flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 px-3 shadow-[inset_0_-1px_0_var(--border)] @md/main:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <h1 className="hidden min-w-0 truncate text-label font-medium text-foreground @4xl/pv:block">{prompt.name}</h1>
              <Select items={prompts.map((p) => ({ value: p.id, label: p.name }))} value={prompt.id} onValueChange={(v) => v && selectPrompt(v as string)}>
                <SelectTrigger aria-label="Prompt" className="h-8 min-w-0 max-w-56 bg-transparent text-label font-medium shadow-none hover:bg-wash @4xl/pv:hidden">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {prompts.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {prodVersion && (
                <Badge variant="ok" className="hidden shrink-0 @md/main:inline-flex">
                  v{prodVersion.n} in production
                </Badge>
              )}
            </div>
            <Button size="sm" variant={isProd ? "secondary" : "default"} onClick={() => setConfirmOpen(true)} disabled={isProd}>
              <RocketIcon aria-hidden data-icon="inline-start" />
              {isProd ? `v${version.n} is live` : `Promote v${version.n}`}
            </Button>
          </header>

          <div className="flex min-h-0 flex-1">
            {!narrow && <div className="min-h-0 w-72 shrink-0 overflow-y-auto p-3 shadow-[inset_-1px_0_0_var(--border)]">{history}</div>}
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
              <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-4 @md/main:px-6 @md/main:py-5">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-heading font-medium text-foreground tabular-nums">v{version.n}</h2>
                    {isProd && <Badge variant="ok">Production</Badge>}
                    {regression && (
                      <Badge variant="destructive">Regression</Badge>
                    )}
                  </div>
                  <p className="text-ui text-foreground text-pretty">{version.message}</p>
                  <p className="flex flex-wrap gap-x-2 text-caption text-muted-foreground">
                    <span>{version.author.name}</span>
                    <span>{version.date}</span>
                  </p>
                </div>
                <Tabs value={tab} onValueChange={(v) => setTab(v as string)} className="gap-4">
                  <TabsList className="w-full @md/main:w-fit">
                    {narrow && <TabsTrigger value="history">History</TabsTrigger>}
                    <TabsTrigger value="changes">Changes</TabsTrigger>
                    <TabsTrigger value="evals">Evals</TabsTrigger>
                    <TabsTrigger value="test">Test</TabsTrigger>
                  </TabsList>
                  {narrow && <TabsContent value="history">{history}</TabsContent>}
                  <TabsContent value="changes">
                    <PromptVersionsDiff
                      prompt={prompt}
                      fromId={view.fromId}
                      toId={view.toId}
                      onFromChange={(fromId) => setView((v) => ({ ...v, fromId }))}
                      onToChange={(toId) => setView((v) => ({ ...v, toId }))}
                    />
                  </TabsContent>
                  <TabsContent value="evals">
                    <PromptVersionsEvals prompt={prompt} version={version} />
                  </TabsContent>
                  <TabsContent value="test">
                    <PromptVersionsTest key={prompt.id} prompt={prompt} version={version} />
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent container={rootRef}>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Promote v{version.n} to production?
              </AlertDialogTitle>
              <AlertDialogDescription>
                v{version.n} replaces v{prodVersion?.n} for every request to {prompt.name}. Its eval score is {pts.format(scoreChange)} points against v{prodVersion?.n}.
                {regression && ` It also scores below v${previousOf(prompt, version)?.n}, the version before it.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={promote} variant={scoreChange < 0 ? "destructive" : "default"}>
                Promote v{version.n}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Toaster>
    </div>
  )
}

export { PromptVersions }
export type { PromptVersionsProps }
