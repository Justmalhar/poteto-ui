"use client"

import * as React from "react"
import { CodeXmlIcon, PlayIcon, SlidersHorizontalIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { advanceWords } from "@/components/templates/stream-words"
import { ModelPlaygroundCode } from "@/components/templates/model-playground-code"
import {
  DEFAULT_MESSAGES,
  PLAYGROUND_MODELS,
  PRESETS,
  scriptedReply,
  type PlaygroundMessage,
  type PlaygroundParams,
  type PlaygroundPreset,
} from "@/components/templates/model-playground-data"
import { ModelPlaygroundMessages } from "@/components/templates/model-playground-messages"
import { ModelPlaygroundCompare, StreamedReply, type CompareColumn, type Stream } from "@/components/templates/model-playground-output"
import { ModelPlaygroundParams } from "@/components/templates/model-playground-params"

type ModelPlaygroundProps = React.ComponentProps<"div"> & {
  /** The preset the system prompt and parameters start from. */
  defaultPresetId?: string
  defaultMessages?: PlaygroundMessage[]
  presets?: PlaygroundPreset[]
  /** Starts in compare mode with these models side by side. Two or three. */
  defaultCompare?: string[]
}

const TICK_MS = 50
const MAX_COLUMNS = 3
const SINGLE = "single"

let seq = 0

const streamFor = (model: string, reply: ReturnType<typeof scriptedReply>): Stream => {
  const spec = PLAYGROUND_MODELS.find((m) => m.id === model) ?? PLAYGROUND_MODELS[0]
  return { ...reply, shown: 0, status: "streaming", delay: Math.round(spec.firstToken / 100), step: Math.max(1, Math.round(spec.tokensPerSecond / 60)) }
}

function ModelPlayground({ defaultPresetId = "support", defaultMessages = DEFAULT_MESSAGES, presets: initialPresets = PRESETS, defaultCompare, className, ...props }: ModelPlaygroundProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [presets, setPresets] = React.useState(initialPresets)
  const start = initialPresets.find((p) => p.id === defaultPresetId) ?? initialPresets[0]
  const [presetId, setPresetId] = React.useState<string | null>(start?.id ?? null)
  const [system, setSystem] = React.useState(start?.system ?? "")
  const [params, setParams] = React.useState<PlaygroundParams>(() => ({
    model: start?.model ?? PLAYGROUND_MODELS[0].id,
    temperature: start?.temperature ?? 1,
    topP: start?.topP ?? 1,
    maxTokens: start?.maxTokens ?? 512,
    stop: start?.stop ?? [],
  }))
  const [messages, setMessages] = React.useState(defaultMessages)
  const [compare, setCompare] = React.useState(!!defaultCompare)
  const [columns, setColumns] = React.useState<CompareColumn[]>(() =>
    (defaultCompare ?? ["poteto-large", "poteto-fast"]).slice(0, MAX_COLUMNS).map((model, i) => ({ id: `c${i + 1}`, model }))
  )
  const [streams, setStreams] = React.useState<Record<string, Stream>>({})
  const [codeOpen, setCodeOpen] = React.useState(false)
  const [paramsOpen, setParamsOpen] = React.useState(false)

  const streaming = Object.values(streams).some((s) => s.status === "streaming")
  const canRun = messages.some((m) => m.role === "user" && m.text.trim())

  React.useEffect(() => {
    if (!streaming) return
    const timer = setTimeout(() => {
      const next: Record<string, Stream> = {}
      for (const [id, s] of Object.entries(streams)) {
        if (s.status !== "streaming") next[id] = s
        else if (s.delay > 0) next[id] = { ...s, delay: s.delay - 1 }
        else {
          const shown = advanceWords(s.text, s.shown, s.step)
          next[id] = { ...s, shown, status: shown >= s.text.length ? "done" : "streaming" }
        }
      }
      const single = next[SINGLE]
      if (single?.status === "done") {
        delete next[SINGLE]
        setMessages((prev) => [...prev, { id: `run-${++seq}`, role: "assistant", text: single.text, stats: single.stats, model: params.model }])
      }
      setStreams(next)
    }, TICK_MS)
    return () => clearTimeout(timer)
  }, [streaming, streams, params.model])

  const patchParams = (patch: Partial<PlaygroundParams>) => {
    setParams((prev) => ({ ...prev, ...patch }))
    setPresetId(null)
  }

  const loadPreset = (id: string) => {
    const preset = presets.find((p) => p.id === id)
    if (!preset) return
    setPresetId(id)
    setSystem(preset.system)
    setParams({ model: preset.model, temperature: preset.temperature, topP: preset.topP, maxTokens: preset.maxTokens, stop: preset.stop })
  }

  const savePreset = (name: string) => {
    const id = `preset-${++seq}`
    setPresets((prev) => [...prev, { id, name, system, ...params }])
    setPresetId(id)
    toasts.add({ title: "Preset saved", description: `${name} is in the preset menu.`, type: "success" })
  }

  const run = () => {
    if (!canRun || streaming) return
    const targets = compare ? columns : [{ id: SINGLE, model: params.model }]
    setStreams(Object.fromEntries(targets.map((t) => [t.id, streamFor(t.model, scriptedReply(t.model, system, messages, params))])))
  }

  const stop = () => {
    const single = streams[SINGLE]
    if (single && single.shown > 0) setMessages((prev) => [...prev, { id: `run-${++seq}`, role: "assistant", text: single.text.slice(0, single.shown) }])
    setStreams((prev) => {
      const next: Record<string, Stream> = {}
      for (const [id, s] of Object.entries(prev)) if (id !== SINGLE) next[id] = s.status === "streaming" ? { ...s, status: "stopped" } : s
      return next
    })
  }

  const setMode = (mode: string) => {
    if (streaming) stop()
    setCompare(mode === "compare")
    setStreams({})
  }

  const addColumn = () => {
    const used = new Set(columns.map((c) => c.model))
    const model = PLAYGROUND_MODELS.find((m) => !used.has(m.id))?.id ?? PLAYGROUND_MODELS[0].id
    setColumns((prev) => [...prev, { id: `c${++seq}`, model }])
  }

  const paramsPanel = (
    <ModelPlaygroundParams
      params={params}
      onChange={patchParams}
      presets={presets}
      presetId={presetId}
      onPresetChange={loadPreset}
      onSavePreset={savePreset}
      compare={compare}
    />
  )

  return (
    <div
      ref={rootRef}
      data-slot="model-playground"
      className={cn("@container/playground relative flex h-full min-h-0 w-full flex-col bg-background", className)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          run()
        } else if (e.key === "Escape" && streaming) stop()
      }}
      {...props}
    >
      <Toaster toastManager={toasts} contained>
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 shadow-[inset_0_-1px_0_var(--border)] @md/playground:px-4">
          <h1 className="hidden min-w-0 flex-1 truncate font-display text-title font-semibold tracking-tight text-foreground @md/playground:block">Playground</h1>
          <ToggleGroup aria-label="Mode" value={[compare ? "compare" : "single"]} onValueChange={(v: string[]) => v[0] && setMode(v[0])} size="sm">
            <ToggleGroupItem value="single">Chat</ToggleGroupItem>
            <ToggleGroupItem value="compare">Compare</ToggleGroupItem>
          </ToggleGroup>
          <div className="ms-auto flex items-center gap-1.5 @md/playground:ms-0">
            <Button variant="ghost" size="sm" onClick={() => setCodeOpen(true)} aria-label="View code" className="text-ink-64 hover:text-foreground">
              <CodeXmlIcon aria-hidden data-icon="inline-start" />
              <span className="hidden @xl/playground:inline">View code</span>
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setParamsOpen(true)} aria-label="Parameters" className="text-ink-64 hover:text-foreground @2xl/playground:hidden">
              <SlidersHorizontalIcon aria-hidden />
            </Button>
            <Button size="sm" onClick={streaming ? stop : run} disabled={!streaming && !canRun} className="min-w-[72px]">
              {streaming ? <SquareIcon aria-hidden data-icon="inline-start" className="fill-current" /> : <PlayIcon aria-hidden data-icon="inline-start" className="fill-current" />}
              {streaming ? "Stop" : "Run"}
              {!streaming && (
                <Kbd className="ms-1 hidden bg-[color-mix(in_srgb,var(--primary-foreground)_18%,transparent)] text-primary-foreground @2xl/playground:inline-flex">⌘↵</Kbd>
              )}
            </Button>
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="@container/main min-h-0 min-w-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-4 py-5 @md/main:px-6">
              <ModelPlaygroundMessages
                system={system}
                onSystemChange={(value) => {
                  setSystem(value)
                  setPresetId(null)
                }}
                messages={messages}
                onMessagesChange={setMessages}
                pending={
                  !compare &&
                  streams[SINGLE] && (
                    <div className="-mx-3 flex flex-col gap-1.5 rounded-lg bg-wash-faint px-3 py-2.5">
                      <span className="flex h-6 items-center text-caption font-medium text-muted-foreground">Assistant</span>
                      <StreamedReply stream={streams[SINGLE]} model={params.model} />
                    </div>
                  )
                }
              />
              {compare && (
                <ModelPlaygroundCompare
                  columns={columns}
                  streams={streams}
                  max={MAX_COLUMNS}
                  onAdd={addColumn}
                  onRemove={(id) => setColumns((prev) => prev.filter((c) => c.id !== id))}
                  onModelChange={(id, model) => {
                    setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, model } : c)))
                    setStreams((prev) => {
                      const next = { ...prev }
                      delete next[id]
                      return next
                    })
                  }}
                />
              )}
            </div>
          </div>
          <aside aria-label="Parameters" className="hidden min-h-0 w-64 shrink-0 overflow-y-auto p-4 shadow-[inset_1px_0_0_var(--border)] @2xl/playground:block">
            {paramsPanel}
          </aside>
        </div>
        <Sheet open={paramsOpen} onOpenChange={setParamsOpen}>
          <SheetContent container={rootRef} side="right" className="gap-0 data-[side=right]:max-w-80">
            <SheetHeader className="p-5 pr-14 pb-2">
              <SheetTitle>Parameters</SheetTitle>
              <SheetDescription>Applied to the next run.</SheetDescription>
            </SheetHeader>
            <div className="p-5 pt-3">{paramsPanel}</div>
          </SheetContent>
        </Sheet>
        <ModelPlaygroundCode open={codeOpen} onOpenChange={setCodeOpen} request={{ ...params, model: compare ? columns[0].model : params.model, system, messages }} container={rootRef} />
      </Toaster>
    </div>
  )
}

export { ModelPlayground }
export type { ModelPlaygroundProps }
