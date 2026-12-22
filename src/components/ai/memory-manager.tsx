"use client"

import * as React from "react"
import { BookmarkIcon, ChevronDownIcon, ClockIcon, PauseIcon, SearchIcon, SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { RunCard, RunCardHead, count, type RunCardProps } from "@/components/ai/run-card"

type MemoryScope = "chat" | "project" | "everywhere"

type MemoryState =
  /** The assistant wants to remember this. It is not used until the person agrees. */
  | "proposed"
  | "saved"
  | "paused"
  /** Past its date. Kept, not used. */
  | "expired"
  /** Gone, with a moment to change your mind. Drop it from the list when that ends. */
  | "forgotten"

type ManagedMemory = {
  id: string
  text: string
  state: MemoryState
  scope: MemoryScope
  /** Where it came from, such as "You said this in Trip to Porto, 12 Dec". */
  origin?: string
  /** Answers it changed, newest first. */
  uses?: { id: string; label: string; when: string }[]
  /** The id of a memory that says something else. */
  conflictsWith?: string
  /** Already formatted, such as "1 March". */
  expires?: string
}

type MemoryComparison = {
  question: string
  /** Leave the answers out while they load. */
  answers?: { with: string; without: string }
}

type MemoryManagerProps = Omit<RunCardProps, "morph" | "announce" | "children" | "onChange"> & {
  memories: ManagedMemory[]
  /** Off means that nothing is used or added. The list stays. */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  /** Every edit goes through here: new text, a new scope, pause, resume, or a yes to a proposal. */
  onChange: (id: string, change: Partial<Pick<ManagedMemory, "text" | "scope" | "state">>) => void
  /** Ends a conflict. keep holds one id, or both when they are true at different times. */
  onResolve?: (keep: string[], drop: string[]) => void
  /** Names the project in the scope menu. */
  project?: string
  onOpenUse?: (memoryId: string, useId: string) => void
  /** Runs one question with and without memory. */
  onCompare?: () => void
  comparison?: MemoryComparison
  /** The memory that starts open. */
  defaultOpenId?: string
}

type Filter = MemoryScope | "all"

// In a shorter list, reading is faster than filtering or searching.
const FILTER_FROM = 5
const SEARCH_FROM = 8

const matches = (memory: ManagedMemory, query: string) => memory.text.toLowerCase().includes(query.trim().toLowerCase())

function Conflict({ pair, onResolve }: { pair: [ManagedMemory, ManagedMemory]; onResolve: (keep: string[], drop: string[]) => void }) {
  const [a, b] = pair
  return (
    <section aria-label="Two memories disagree" className="mx-2 mt-2 flex min-w-0 flex-col gap-2.5 rounded-sm bg-wash-faint p-3">
      <div className="flex items-start gap-2">
        <StatusIcon aria-hidden status="warning" className="mt-px" />
        <h3 className="min-w-0 flex-1 text-ui font-medium">These two disagree. Which is right?</h3>
      </div>
      <div className="grid gap-2 @md:grid-cols-2">
        {pair.map((memory, index) => (
          <div key={memory.id} className="flex min-w-0 flex-col gap-1 rounded-xs bg-card p-3">
            <p className="text-ui font-medium text-pretty wrap-break-word">{memory.text}</p>
            {memory.origin && <p className="text-caption font-normal text-pretty text-muted-foreground">{memory.origin}</p>}
            <div className="mt-auto pt-2">
              <Button variant="secondary" size="sm" aria-label={`Keep: ${memory.text}`} onClick={() => onResolve([memory.id], [pair[1 - index].id])}>
                Keep this
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Button variant="ghost" size="sm" className="self-end" onClick={() => onResolve([a.id, b.id], [])}>
        Both are true
      </Button>
    </section>
  )
}

function Proposal({ memory, disabled, onChange }: { memory: ManagedMemory; disabled: boolean; onChange: (change: Partial<ManagedMemory>) => void }) {
  return (
    <li className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-2 py-2">
      <div className="flex min-w-0 flex-1 basis-48 items-start gap-2.5">
        <span className="flex h-[17px] w-4 shrink-0 items-center justify-center">
          <SparklesIcon aria-hidden className="size-4 text-ink-3" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-ui font-medium text-pretty wrap-break-word">{memory.text}</p>
          <p className="mt-0.5 text-caption font-normal text-pretty text-muted-foreground">{memory.origin ?? "Not used yet"}</p>
        </div>
      </div>
      <div className="ml-6.5 flex shrink-0 gap-1 @sm:ml-0">
        <Button size="sm" variant="secondary" disabled={disabled} aria-label={`Remember: ${memory.text}`} onClick={() => onChange({ state: "saved" })}>
          Remember
        </Button>
        <Button size="sm" variant="ghost" aria-label={`Do not remember: ${memory.text}`} onClick={() => onChange({ state: "forgotten" })}>
          No
        </Button>
      </div>
    </li>
  )
}

type RowProps = {
  memory: ManagedMemory
  scopes: Record<MemoryScope, string>
  enabled: boolean
  defaultOpen: boolean
  onChange: (change: Partial<Pick<ManagedMemory, "text" | "scope" | "state">>) => void
  /** Puts it back the way it was before it was forgotten. */
  onUndo: () => void
  onOpenUse?: (useId: string) => void
}

function MemoryRow({ memory, scopes, enabled, defaultOpen, onChange, onUndo, onOpenUse }: RowProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(defaultOpen)
  const [draft, setDraft] = React.useState<string>()
  const edit = React.useRef<HTMLButtonElement>(null)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const undo = React.useRef<HTMLButtonElement>(null)
  const goTo = React.useRef<"edit" | "field" | "undo">(null)
  const editing = draft !== undefined
  const uses = memory.uses ?? []

  // The pressed button leaves with its panel, so the next useful one takes the focus.
  React.useEffect(() => {
    const target = goTo.current && { edit, field, undo }[goTo.current].current
    if (!target) return
    goTo.current = null
    target.focus({ preventScroll: true })
  })

  if (memory.state === "forgotten") {
    return (
      <li className="flex min-h-11 min-w-0 items-center gap-2 py-1.5 pr-2 pl-8.5">
        <p className="min-w-0 flex-1 truncate text-ui font-normal text-muted-foreground">
          Forgotten: <span className="line-through">{memory.text}</span>
        </p>
        <Button ref={undo} variant="ghost" size="sm" aria-label={`Undo, keep: ${memory.text}`} onClick={onUndo}>
          Undo
        </Button>
      </li>
    )
  }

  const asleep = memory.state !== "saved"
  const facts = [
    scopes[memory.scope],
    memory.state === "paused" && "paused",
    memory.state === "expired" && `ended${memory.expires ? ` on ${memory.expires}` : ""}`,
    memory.state === "saved" && memory.expires && `until ${memory.expires}`,
  ].filter(Boolean)
  const Icon = memory.state === "paused" ? PauseIcon : memory.state === "expired" ? ClockIcon : BookmarkIcon

  return (
    <li>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="group/memory flex min-h-11 w-full min-w-0 items-start gap-2.5 px-2 py-1.5 text-left hover:bg-wash-faint motion-safe:active:not-data-disabled:scale-100">
          <span className="flex h-[17px] w-4 shrink-0 items-center justify-center">
            <Icon aria-hidden className="size-4 text-ink-3" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={cn("block text-ui font-medium text-pretty wrap-break-word", (asleep || !enabled) && "text-muted-foreground")}>{memory.text}</span>
            <span className="mt-0.5 block text-caption font-normal text-muted-foreground">{facts.join(", ")}</span>
          </span>
          <span className="flex h-[17px] items-center">
            <ChevronDownIcon aria-hidden className="size-3.5 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/memory:rotate-180 motion-reduce:transition-none" />
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mr-2 mb-2 ml-8.5 flex min-w-0 flex-col gap-3 rounded-sm bg-wash-faint p-3">
            {editing ? (
              <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault()
                  const text = draft.trim()
                  if (!text) return
                  goTo.current = "edit"
                  setDraft(undefined)
                  if (text !== memory.text) onChange({ text })
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return
                  event.stopPropagation()
                  goTo.current = "edit"
                  setDraft(undefined)
                }}
              >
                <Textarea ref={field} aria-label="What the assistant remembers" rows={2} value={draft} className="min-h-14 resize-none bg-card md:text-ui" onChange={(event) => setDraft(event.target.value)} />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      goTo.current = "edit"
                      setDraft(undefined)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={!draft.trim()}>
                    Save
                  </Button>
                </div>
              </form>
            ) : (
              <>
                {memory.origin && <p className="text-ui font-normal text-pretty">{memory.origin}</p>}
                <div className="flex min-w-0 flex-col gap-1">
                  <p id={`${id}-uses`} className="text-caption text-muted-foreground">
                    {uses.length > 0 ? `Used in ${count(uses.length, "answer")}` : "Not used in an answer yet"}
                  </p>
                  {uses.length > 0 && (
                    <ul aria-labelledby={`${id}-uses`} className="flex flex-col">
                      {uses.map((use) => {
                        const line = (
                          <>
                            <span className="min-w-0 flex-1 truncate text-ui font-normal">{use.label}</span>
                            <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{use.when}</span>
                          </>
                        )
                        return (
                          <li key={use.id}>
                            {onOpenUse ? (
                              <button
                                type="button"
                                onClick={() => onOpenUse(use.id)}
                                className="-mx-1.5 flex min-h-7 w-[calc(100%+12px)] min-w-0 items-center gap-3 rounded-xs px-1.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash-firm focus-visible:shadow-focus pointer-coarse:min-h-11"
                              >
                                {line}
                              </button>
                            ) : (
                              <span className="flex min-h-7 min-w-0 items-center gap-3">{line}</span>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <label htmlFor={`${id}-scope`} className="text-caption text-muted-foreground">
                    Use it in
                  </label>
                  <NativeSelect id={`${id}-scope`} size="sm" className="pointer-coarse:[&_select]:h-11!" value={memory.scope} onChange={(event) => onChange({ scope: event.target.value as MemoryScope })}>
                    {(Object.keys(scopes) as MemoryScope[]).map((scope) => (
                      <NativeSelectOption key={scope} value={scope}>
                        {scopes[scope]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    ref={edit}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      goTo.current = "field"
                      setDraft(memory.text)
                    }}
                  >
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onChange({ state: asleep ? "saved" : "paused" })}>
                    {memory.state === "expired" ? "Keep using it" : asleep ? "Resume" : "Pause"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive-ink"
                    onClick={() => {
                      goTo.current = "undo"
                      setOpen(false)
                      onChange({ state: "forgotten" })
                    }}
                  >
                    Forget
                  </Button>
                </div>
              </>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

function Comparison({ question, answers }: MemoryComparison) {
  return (
    <section aria-label="The same question, with and without memory" aria-busy={!answers} className="mx-2 mb-2 flex min-w-0 flex-col gap-2.5 rounded-sm bg-wash-faint p-3">
      <p className="text-ui font-medium text-pretty wrap-break-word">{question}</p>
      <div className="grid gap-2 @md:grid-cols-2">
        {(["with", "without"] as const).map((side) => (
          <div key={side} className="flex min-w-0 flex-col gap-1 rounded-xs bg-card p-3">
            <p className="text-caption text-muted-foreground">{side === "with" ? "With memory" : "Without memory"}</p>
            {answers ? (
              <p className="text-ui/5 font-normal text-pretty wrap-break-word">{answers[side]}</p>
            ) : (
              <>
                <Skeleton className="my-1 h-3" />
                <Skeleton className="my-1 h-3 w-2/3" />
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

function MemoryManager({
  memories,
  enabled,
  onEnabledChange,
  onChange,
  onResolve,
  project = "This project",
  onOpenUse,
  onCompare,
  comparison,
  defaultOpenId,
  className,
  ...props
}: MemoryManagerProps) {
  const switchId = React.useId()
  const [filter, setFilter] = React.useState<Filter>("all")
  const [query, setQuery] = React.useState("")
  const before = React.useRef(new Map<string, MemoryState>())
  const change = (memory: ManagedMemory, next: Partial<Pick<ManagedMemory, "text" | "scope" | "state">>) => {
    if (next.state === "forgotten") before.current.set(memory.id, memory.state)
    onChange(memory.id, next)
  }
  const scopes: Record<MemoryScope, string> = { everywhere: "Every chat", project, chat: "This chat" }

  const byId = new Map(memories.map((memory) => [memory.id, memory]))
  const pairs: [ManagedMemory, ManagedMemory][] = []
  const paired = new Set<string>()
  // While memory is off nothing needs settling, and the two stay in the list.
  if (onResolve && enabled) {
    for (const memory of memories) {
      const other = memory.conflictsWith ? byId.get(memory.conflictsWith) : undefined
      if (!other || paired.has(memory.id) || paired.has(other.id) || memory.state !== "saved" || other.state !== "saved") continue
      paired.add(memory.id).add(other.id)
      pairs.push([memory, other])
    }
  }
  const proposed = memories.filter((memory) => memory.state === "proposed")
  const list = memories.filter((memory) => memory.state !== "proposed" && !paired.has(memory.id))
  const used = memories.filter((memory) => memory.state === "saved").length
  const present = new Set(list.map((memory) => memory.scope))
  const searchable = list.length >= SEARCH_FROM
  const filterable = list.length >= FILTER_FROM && present.size > 1
  // A control that has left the screen must not go on hiding rows.
  const active = filterable && filter !== "all" && present.has(filter) ? filter : "all"
  const search = searchable ? query : ""
  const shown = list.filter((memory) => (active === "all" || memory.scope === active) && matches(memory, search))
  const last = memories.findLast((memory) => memory.state === "forgotten")

  return (
    <RunCard
      data-slot="memory-manager"
      data-enabled={enabled}
      aria-label="Memory"
      announce={!enabled ? "Memory is off" : last ? `Forgotten: ${last.text}` : ""}
      className={className}
      {...props}
    >
      <RunCardHead
        icon={<BookmarkIcon aria-hidden className="size-4 text-ink-3" />}
        title={<label htmlFor={switchId}>Memory</label>}
        detail={enabled ? `${count(used, "thing")} the assistant uses about you` : "Off. Nothing is used and nothing new is saved."}
        close={<Switch id={switchId} checked={enabled} onCheckedChange={onEnabledChange} />}
      />
      {onResolve && pairs.map((pair) => <Conflict key={pair[0].id} pair={pair} onResolve={onResolve} />)}
      {proposed.length > 0 && (
        <section aria-label="Waiting for your yes" className="pt-2">
          <h3 className="px-2 pt-1 text-caption font-medium text-muted-foreground @sm:pl-8.5">Remember this?</h3>
          <ul>
            {proposed.map((memory) => (
              <Proposal key={memory.id} memory={memory} disabled={!enabled} onChange={(next) => change(memory, next)} />
            ))}
          </ul>
        </section>
      )}
      {list.length > 0 && (
        <section aria-label="Saved memories" className="pt-2">
          {(filterable || searchable) && (
            <div className="flex flex-col gap-2 px-2 pb-2">
              {searchable && (
                <InputGroup className="h-8 pointer-coarse:h-11">
                  <InputGroupAddon>
                    <SearchIcon aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput type="search" aria-label="Search memories" placeholder="Search" value={query} className="md:text-ui" onChange={(event) => setQuery(event.target.value)} />
                </InputGroup>
              )}
              {filterable && (
                <ToggleGroup aria-label="Show memories used in" size="sm" className="max-w-full" value={[active]} onValueChange={(next: string[]) => next[0] && setFilter(next[0] as Filter)}>
                  <ToggleGroupItem value="all">All</ToggleGroupItem>
                  {(["everywhere", "project", "chat"] as const).map(
                    (scope) =>
                      present.has(scope) && (
                        <ToggleGroupItem key={scope} value={scope} className="min-w-0 shrink">
                          {scope === "project" ? "Project" : scopes[scope]}
                        </ToggleGroupItem>
                      )
                  )}
                </ToggleGroup>
              )}
            </div>
          )}
          <ul className="flex flex-col">
            {shown.map((memory) => (
              <MemoryRow
                key={memory.id}
                memory={memory}
                scopes={scopes}
                defaultOpen={memory.id === defaultOpenId}
                enabled={enabled}
                onChange={(next) => change(memory, next)}
                onUndo={() => onChange(memory.id, { state: before.current.get(memory.id) ?? "saved" })}
                onOpenUse={onOpenUse && ((useId) => onOpenUse(memory.id, useId))}
              />
            ))}
          </ul>
          {shown.length === 0 && <p className="px-2 py-3 text-ui font-normal text-muted-foreground">{`Nothing about "${search.trim()}".`}</p>}
        </section>
      )}
      {memories.length === 0 && <p className="px-2 pt-1 pb-3 text-ui font-normal text-pretty text-muted-foreground @sm:pl-8.5">Nothing saved yet. Tell the assistant to remember something, and it shows up here.</p>}
      {comparison && enabled && (
        <div className="pt-2">
          <Comparison {...comparison} />
        </div>
      )}
      {onCompare && !comparison && enabled && used > 0 && (
        <div className="flex justify-end px-2 pt-2 pb-2">
          <Button variant="secondary" size="sm" onClick={onCompare}>
            Try a question without it
          </Button>
        </div>
      )}
    </RunCard>
  )
}

export { MemoryManager }
export type { MemoryManagerProps, ManagedMemory, MemoryState, MemoryScope, MemoryComparison }
