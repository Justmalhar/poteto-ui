"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, CodeIcon, ComponentIcon, DownloadIcon, EyeIcon, FileTextIcon, PanelTopIcon, SparklesIcon, TextQuoteIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CodeBlock } from "@/components/ai/code-block"
import { ComposerAction } from "@/components/ai/composer"

type ArtifactKind = "document" | "page" | "component"

type ArtifactVersion = {
  id: string
  by: "agent" | "you"
  /** What changed, such as "Shorter opening". */
  note?: string
  /** When, already in words, such as "2 min ago". */
  time?: string
  /** Its preview did not work. A later failure points back past this one. */
  failed?: boolean
}

/** One part that both sides changed. Both texts are shown as plain text. */
type ArtifactClash = { id: string; part: string; yours: string; agents: string }

type ArtifactState =
  | { type: "writing"; part?: string }
  | { type: "saved" }
  /** The person typed something that is not a version yet. */
  | { type: "edited" }
  | { type: "stopped" }
  | { type: "failed"; reason: string }
  /** The agent finished a version while the person was editing the one before. */
  | { type: "conflict"; clashes: ArtifactClash[]; merged?: number }

type ArtifactChoice = "yours" | "agents"

/** What a request is about: a part of the artifact, a piece of selected text, or both. */
type ArtifactTarget = { part?: string; label?: string; quote?: string }

const KIND = { document: FileTextIcon, page: PanelTopIcon, component: ComponentIcon }
const WHO = { agent: "Assistant", you: "You" }
const HIGHLIGHT = "poteto-artifact"

// These buttons go away with their own press, which would drop the focus.
const focusPanel = (event: React.MouseEvent<HTMLElement>) => event.currentTarget.closest<HTMLElement>("[data-slot=artifact-panel]")?.focus({ preventScroll: true })

const PartContext = React.createContext<{ picked?: string; canAsk: boolean; pick: (target: ArtifactTarget) => void }>({ canAsk: false, pick: () => {} })

type ArtifactPartProps = Omit<React.ComponentProps<"div">, "id"> & {
  id: string
  /** Names the part in the request, such as "Rollback plan". */
  label: string
  /** Marks a part that is new or different in this version. */
  changed?: boolean
}

function ArtifactPart({ id, label, changed = false, className, children, ...props }: ArtifactPartProps) {
  const { picked, canAsk, pick } = React.useContext(PartContext)
  const on = picked === id
  return (
    <div
      data-slot="artifact-part"
      data-part={id}
      data-label={label}
      data-picked={on || undefined}
      className={cn(
        "group/part relative -mx-3 rounded-sm px-3 py-2 transition-[background-color,box-shadow] duration-[160ms] ease-out-soft motion-reduce:transition-none",
        canAsk && "hover:bg-wash-faint",
        on && "bg-[color-mix(in_srgb,var(--pt-pick)_7%,transparent)] shadow-[inset_0_0_0_1.5px_var(--pt-pick)] hover:bg-[color-mix(in_srgb,var(--pt-pick)_7%,transparent)]",
        className
      )}
      {...props}
    >
      {children}
      <div className="absolute top-1.5 right-2 grid items-center justify-items-end *:col-start-1 *:row-start-1">
        {changed && !on && <Badge variant="wash" className={cn(canAsk && "group-focus-within/part:opacity-0 group-hover/part:opacity-0")}>Changed</Badge>}
        {canAsk && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            data-part-ask={id}
            aria-pressed={on}
            aria-label={`Ask for a change to ${label}`}
            onClick={() => pick({ part: id, label })}
            className="opacity-0 group-hover/part:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100 pointer-coarse:opacity-100"
          >
            <SparklesIcon aria-hidden data-icon="inline-start" />
            {on ? "Picked" : "Change"}
          </Button>
        )}
      </div>
    </div>
  )
}

const statusOf = (state: ArtifactState, count: number, latest?: ArtifactVersion): { icon: Status; text: string } => {
  switch (state.type) {
    case "writing":
      return { icon: "running", text: state.part ? `Writing ${state.part}` : `Writing version ${count}` }
    case "saved":
      return { icon: "done", text: latest?.by === "you" ? "Saved, edited by you" : "Saved" }
    case "edited":
      return { icon: "queued", text: "Edited by you, not saved yet" }
    case "stopped":
      return { icon: "cancelled", text: "Stopped, partly written" }
    case "failed":
      return { icon: "failed", text: "Preview failed" }
    case "conflict":
      return { icon: "waiting", text: `${state.clashes.length === 1 ? "One part needs" : `${state.clashes.length} parts need`} your choice` }
  }
}

type VersionPickerProps = { versions: ArtifactVersion[]; index: number; onVersionChange: (id: string) => void }

function VersionPicker({ versions, index, onVersionChange }: VersionPickerProps) {
  const step = (by: number) => {
    const next = versions[index + by]
    return { "aria-disabled": !next || undefined, onClick: () => next && onVersionChange(next.id), className: "text-ink-3 hover:text-foreground aria-disabled:opacity-40 aria-disabled:hover:bg-transparent" }
  }
  return (
    <div role="group" aria-label="Version" className="flex shrink-0 items-center rounded-full bg-wash">
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Older version" {...step(-1)}>
        <ChevronLeftIcon aria-hidden />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button type="button" variant="ghost" size="sm" className="px-1.5 tabular-nums" aria-label={`Version ${index + 1} of ${versions.length}, show all`} />}
        >
          {index + 1} of {versions.length}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72 max-w-[calc(100vw-2rem)]">
          <DropdownMenuRadioGroup value={versions[index]?.id} onValueChange={(id) => onVersionChange(id as string)}>
            {versions
              .map((version, at) => (
                <DropdownMenuRadioItem key={version.id} value={version.id} className="h-auto items-start py-2">
                  <span className="w-[2ch] shrink-0 text-end text-muted-foreground tabular-nums">{at + 1}</span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="wrap-break-word whitespace-normal">{version.note ?? `Version ${at + 1}`}</span>
                    <span className="text-caption text-muted-foreground">{[WHO[version.by], version.time, version.failed && "preview failed"].filter(Boolean).join(", ")}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))
              .reverse()}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Newer version" {...step(1)}>
        <ChevronRightIcon aria-hidden />
      </Button>
    </div>
  )
}

function Band({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 bg-wash-faint px-4 py-2 shadow-[inset_0_-1px_0_var(--border)]">
      <p className="min-w-0 flex-1 basis-48 text-ui font-medium text-pretty wrap-break-word">{children}</p>
      {actions && <div className="flex flex-wrap items-center gap-1.5">{actions}</div>}
    </div>
  )
}

type ConflictProps = { state: Extract<ArtifactState, { type: "conflict" }>; next: number; onResolve?: (choices: Record<string, ArtifactChoice>) => void }

function Conflict({ state, next, onResolve }: ConflictProps) {
  const id = React.useId()
  const [choices, setChoices] = React.useState<Record<string, ArtifactChoice>>({})
  const left = state.clashes.filter((clash) => !choices[clash.id]).length
  return (
    <div role="group" aria-labelledby={`${id}-title`} className="max-h-[70%] shrink-0 overflow-y-auto bg-wash-faint px-4 py-3 shadow-[inset_0_-1px_0_var(--border)]">
      <p id={`${id}-title`} className="text-label font-medium text-balance">You and the assistant changed the same part</p>
      <p className="mt-0.5 text-ui font-normal text-pretty text-muted-foreground">
        {state.merged ? `${state.merged === 1 ? "1 other edit was" : `${state.merged} other edits were`} merged. ` : ""}
        Both versions stay in the history.
      </p>
      {state.clashes.map((clash) => (
        <div key={clash.id} className="mt-3">
          <p id={`${id}-${clash.id}`} className="text-ui font-medium">{clash.part}</p>
          <RadioGroup
            aria-labelledby={`${id}-${clash.id}`}
            value={choices[clash.id] ?? null}
            onValueChange={(value) => setChoices((all) => ({ ...all, [clash.id]: value as ArtifactChoice }))}
            className="mt-1.5 grid gap-2 @lg:grid-cols-2"
          >
            {(["yours", "agents"] as const).map((side) => (
              <label
                key={side}
                className="flex min-w-0 cursor-pointer items-start gap-2.5 rounded-sm bg-card p-3 shadow-ring transition-[box-shadow] duration-[160ms] has-data-checked:shadow-[0_0_0_1.5px_var(--foreground)] motion-reduce:transition-none"
              >
                <RadioGroupItem value={side} />
                <span className="min-w-0 flex-1">
                  <span className="block text-ui font-medium">{side === "yours" ? "Yours" : "Assistant"}</span>
                  <span className="mt-0.5 block text-ui/5 font-normal whitespace-pre-line wrap-break-word text-muted-foreground">{clash[side]}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </div>
      ))}
      <div className="mt-3 flex items-center justify-end gap-3">
        {left > 0 && <span className="text-caption text-muted-foreground tabular-nums">{left === 1 ? "Pick one to go on" : `${left} left to pick`}</span>}
        <Button type="button" size="sm" disabled={left > 0} onClick={(event) => { focusPanel(event); onResolve?.(choices) }}>
          Save as version {next}
        </Button>
      </div>
    </div>
  )
}

type ArtifactPanelProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: string
  kind?: ArtifactKind
  state: ArtifactState
  /** Oldest first. While the agent writes, its unfinished version is the last one. */
  versions: ArtifactVersion[]
  /** The id of the version on screen. */
  version: string
  onVersionChange: (id: string) => void
  /** The text behind the artifact. Adds the code view and Copy. It is only ever shown as text. */
  source?: string
  /** For the code view. */
  filename?: string
  language?: string
  /** Adds the request field, the Change button on each part, and asking about selected text. */
  onAsk?: (request: string, target?: ArtifactTarget) => void
  onStop?: () => void
  /** Makes an older version the newest one. */
  onRestore?: (id: string) => void
  /** Sends a failed preview back to the agent. */
  onFix?: (reason: string) => void
  /** One choice for each clash, by its id. */
  onResolve?: (choices: Record<string, ArtifactChoice>) => void
  onDownload?: () => void
  onClose?: () => void
  stroke?: boolean
  /** The rendered artifact. You decide what is safe to render. Put generated markup in a sandbox such as Web Preview. */
  children?: React.ReactNode
}

function ArtifactPanel({
  title,
  kind = "document",
  state,
  versions,
  version,
  onVersionChange,
  source,
  filename,
  language,
  onAsk,
  onStop,
  onRestore,
  onFix,
  onResolve,
  onDownload,
  onClose,
  stroke = true,
  className,
  onKeyDown,
  children,
  ...props
}: ArtifactPanelProps) {
  const body = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const following = React.useRef(false)
  const [view, setView] = React.useState<"preview" | "code">("preview")
  const [target, setTarget] = React.useState<ArtifactTarget>()
  const [request, setRequest] = React.useState("")

  const found = versions.findIndex((entry) => entry.id === version)
  const index = found < 0 ? versions.length - 1 : found
  const latest = versions.length - 1
  const old = index < latest
  const writing = state.type === "writing"
  const canAsk = !!onAsk && !old && !writing && state.type !== "conflict"
  const status = statusOf(state, versions.length, versions[latest])
  const failed = state.type === "failed" && !old
  const good = failed ? versions.findLastIndex((entry, at) => at < latest && !entry.failed) : -1
  const code = view === "code" && source !== undefined
  const Icon = KIND[kind]

  // New text only pulls the page down for someone already reading at the end.
  React.useEffect(() => {
    if (!writing || !content.current) return
    const { scrollHeight, scrollTop, clientHeight } = body.current!
    following.current = scrollHeight - scrollTop - clientHeight < 8
    const observer = new ResizeObserver(() => {
      if (following.current && body.current) body.current.scrollTop = body.current.scrollHeight
    })
    observer.observe(content.current)
    return () => observer.disconnect()
  }, [writing])

  React.useEffect(() => {
    if (!canAsk) return
    const read = () => {
      const selection = document.getSelection()
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null
      // The selection also moves when the request field takes the focus. That must not drop the quote.
      if (!range || !content.current?.contains(range.commonAncestorContainer)) return
      const quote = selection!.toString().replace(/\s+/g, " ").trim()
      if (!quote) {
        CSS.highlights?.delete(HIGHLIGHT)
        return setTarget((now) => (now?.quote ? undefined : now))
      }
      const start = range.startContainer
      const part = (start instanceof Element ? start : start.parentElement)?.closest<HTMLElement>("[data-part]")
      CSS.highlights?.set(HIGHLIGHT, new Highlight(range.cloneRange()))
      setTarget({ part: part?.dataset.part, label: part?.dataset.label, quote })
    }
    document.addEventListener("selectionchange", read)
    return () => {
      document.removeEventListener("selectionchange", read)
      CSS.highlights?.delete(HIGHLIGHT)
    }
  }, [canAsk])

  const clear = () => {
    CSS.highlights?.delete(HIGHLIGHT)
    setTarget(undefined)
  }
  const context = React.useMemo(
    () => ({
      picked: canAsk && !target?.quote ? target?.part : undefined,
      canAsk,
      pick: (next: ArtifactTarget) => {
        CSS.highlights?.delete(HIGHLIGHT)
        setTarget(next)
        field.current?.focus({ preventScroll: true })
      },
    }),
    [canAsk, target]
  )

  const about = canAsk ? target : undefined

  return (
    <section
      data-slot="artifact-panel"
      tabIndex={-1}
      data-state={state.type}
      aria-label={title}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === "Escape" && !event.defaultPrevented && !event.nativeEvent.isComposing && !request) onClose?.()
      }}
      className={cn("@container flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-lg bg-card text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
      {...props}
    >
      <style href="poteto-artifact" precedence="default">{`::highlight(${HIGHLIGHT}){background-color:color-mix(in srgb,var(--pt-pick) 26%,transparent)}`}</style>
      <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 py-2.5 pr-3 pl-4 shadow-[inset_0_-1px_0_var(--border)]">
        <div className="flex min-w-0 flex-1 basis-[calc(100%-3rem)] items-center gap-3 @xl:basis-0">
          <Icon aria-hidden className="size-[18px] shrink-0 text-ink-3 @max-xs:hidden" />
          <div className="min-w-0">
            <h2 className="truncate text-label font-medium" title={title}>{title}</h2>
            <p role="status" className="flex min-w-0 items-center gap-1 text-caption text-muted-foreground">
              <StatusIcon aria-hidden status={status.icon} className="size-3" />
              <span className="truncate">{status.text}</span>
            </p>
          </div>
        </div>
        {onClose && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Close ${title}`} onClick={onClose} className="text-ink-3 hover:text-foreground @xl:order-1">
            <XIcon aria-hidden />
          </Button>
        )}
        <div className="flex basis-full items-center gap-1.5 @xl:basis-auto">
          <VersionPicker versions={versions} index={index} onVersionChange={onVersionChange} />
          <span className="flex-1" />
          {source !== undefined && kind !== "document" && (
            <ToggleGroup size="sm" aria-label="View" value={[view]} onValueChange={([next]) => next && setView(next as "preview" | "code")}>
              <ToggleGroupItem value="preview" aria-label="Preview"><EyeIcon aria-hidden /></ToggleGroupItem>
              <ToggleGroupItem value="code" aria-label="Code"><CodeIcon aria-hidden /></ToggleGroupItem>
            </ToggleGroup>
          )}
          <div className="flex items-center">
            {source !== undefined && <CopyButton value={source} aria-label="Copy the text" disabled={writing && !old} />}
            {onDownload && (
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Download" disabled={writing && !old} onClick={onDownload} className="text-ink-3 hover:text-foreground">
                <DownloadIcon aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </header>

      {old ? (
        <Band
          actions={
            <>
              {onRestore && !writing && state.type !== "conflict" && (
                <Button type="button" variant="secondary" size="sm" onClick={(event) => { focusPanel(event); onRestore(versions[index].id) }}>Restore this one</Button>
              )}
              <Button type="button" variant="ghost" size="sm" onClick={(event) => { focusPanel(event); onVersionChange(versions[latest].id) }}>Go to the latest</Button>
            </>
          }
        >
          {writing ? `Version ${index + 1}, while version ${latest + 1} is being written` : `Version ${index + 1}, an older one`}
        </Band>
      ) : (
        state.type === "conflict" && <Conflict key={state.clashes.map((clash) => clash.id).join()} state={state} next={versions.length + 1} onResolve={onResolve} />
      )}

      <div
        ref={body}
        role="region"
        aria-label={`Contents of ${title}`}
        aria-busy={(writing && !old) || undefined}
        tabIndex={0}
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
          following.current = scrollHeight - scrollTop - clientHeight < 8
        }}
        className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
      >
        {code ? (
          <div className="p-3">
            <CodeBlock code={source} filename={filename} language={language} lineNumbers />
          </div>
        ) : failed ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
            <StatusIcon aria-hidden status="failed" className="mb-1 size-5" />
            <p className="text-label font-medium">Version {latest + 1} could not be shown</p>
            <p className="max-w-[46ch] text-ui font-normal text-pretty wrap-anywhere text-muted-foreground">{state.reason}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {onFix && <Button type="button" size="sm" onClick={(event) => { focusPanel(event); onFix(state.reason) }}>Ask for a fix</Button>}
              {good >= 0 && (
                <Button type="button" variant="secondary" size="sm" onClick={(event) => { focusPanel(event); onVersionChange(versions[good].id) }}>Open version {good + 1}, the last that worked</Button>
              )}
            </div>
          </div>
        ) : (
          <PartContext.Provider value={context}>
            <div ref={content} className={cn(kind === "document" ? "mx-auto w-full max-w-[680px] px-6 py-6 @2xl:py-8" : "flex flex-1 flex-col *:flex-1")}>
              {children}
            </div>
          </PartContext.Provider>
        )}
      </div>

      {onAsk && !old && state.type !== "conflict" && (
        <form
          className="flex shrink-0 flex-col gap-2 p-3 shadow-[inset_0_1px_0_var(--border)]"
          onSubmit={(event) => {
            event.preventDefault()
            if (!canAsk || !request.trim()) return
            onAsk(request.trim(), about)
            setRequest("")
            clear()
          }}
        >
          {about && (
            <div className="flex h-7 max-w-full min-w-0 items-center gap-1.5 self-start rounded-full bg-[color-mix(in_srgb,var(--pt-pick)_12%,var(--card))] pr-0.5 pl-2.5 text-ui font-medium">
              <TextQuoteIcon aria-hidden className="size-3.5 shrink-0 text-pick" />
              <span className="truncate">{about.quote ?? about.label}</span>
              <Button type="button" variant="ghost" size="icon-xs" aria-label="Ask about the whole artifact instead" onClick={() => { clear(); field.current?.focus() }}>
                <XIcon aria-hidden />
              </Button>
            </div>
          )}
          <div className="flex h-11 min-w-0 items-center gap-2 rounded-full bg-wash-faint pr-1 pl-4 shadow-ring-inset has-[input:focus-visible]:shadow-[inset_0_0_0_1px_var(--ring)]">
            <input
              ref={field}
              value={request}
              aria-label={about ? `What should change in ${about.label ?? "the selected text"}` : "Ask for a change"}
              placeholder={writing ? "Ask once this version is done" : about ? "What should change here?" : "Ask for a change"}
              onChange={(event) => setRequest(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !about || event.nativeEvent.isComposing) return
                event.preventDefault()
                clear()
                if (about.part) content.current?.querySelector<HTMLElement>(`[data-part-ask="${CSS.escape(about.part)}"]`)?.focus()
              }}
              className="min-w-0 flex-1 bg-transparent text-title outline-none placeholder:text-muted-foreground md:text-label"
            />
            <ComposerAction state={writing && onStop ? "stop" : request.trim() && canAsk ? "send" : "empty"} onStop={onStop} />
          </div>
        </form>
      )}
    </section>
  )
}

type ArtifactCardProps = Omit<React.ComponentProps<"button">, "title"> & {
  title: string
  kind?: ArtifactKind
  state: ArtifactState
  versions: ArtifactVersion[]
  /** The panel shows this artifact now. */
  open?: boolean
}

/** Stands in the message that made the artifact, and opens the panel. */
function ArtifactCard({ title, kind = "document", state, versions, open = false, className, ...props }: ArtifactCardProps) {
  const Icon = KIND[kind]
  return (
    <button
      type="button"
      data-slot="artifact-card"
      aria-pressed={open}
      className={cn(
        "press flex w-full max-w-sm min-w-0 items-center gap-3 rounded-lg bg-card p-2.5 pr-4 text-left shadow-ring outline-none hover:bg-wash-faint focus-visible:shadow-focus aria-pressed:bg-wash",
        className
      )}
      {...props}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-wash text-ink-3">
        <Icon aria-hidden className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-label font-medium">{title}</span>
        <span className="truncate text-caption text-muted-foreground">{state.type === "saved" ? `Version ${versions.length}` : statusOf(state, versions.length, versions.at(-1)).text}</span>
      </span>
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
    </button>
  )
}

export { ArtifactPanel, ArtifactPart, ArtifactCard }
export type { ArtifactPanelProps, ArtifactPartProps, ArtifactCardProps, ArtifactState, ArtifactVersion, ArtifactClash, ArtifactChoice, ArtifactTarget, ArtifactKind }
