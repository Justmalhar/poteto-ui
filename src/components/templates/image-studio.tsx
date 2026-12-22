"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { GalleryVerticalEndIcon, ImagesIcon, PaletteIcon, RatioIcon, RotateCcwIcon, SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Composer } from "@/components/ai/composer"
import { ComposerPanel, ComposerPanelChip, ComposerPanelGroup } from "@/components/ai/composer-panel"
import { GenerationCard } from "@/components/ai/generation-card"
import { Suggestions } from "@/components/ai/suggestions"
import {
  ASPECTS,
  ASPECT_CLASS,
  COUNTS,
  KIND_LABEL,
  PROMPT_IDEAS,
  SESSIONS,
  STYLES,
  makeRun,
  paint,
  type Aspect,
  type Run,
  type Session,
  type Style,
} from "@/components/templates/image-studio-data"
import { ImageStudioHistory } from "@/components/templates/image-studio-history"
import { ImageStudioViewer, type Viewing } from "@/components/templates/image-studio-viewer"

const TICK_MS = 80

type ImageStudioProps = React.ComponentProps<"div"> & {
  sessions?: Session[]
  defaultStyle?: Style
  defaultAspect?: Aspect
}

function RunRow({ run, progress, onOpen, onReuse }: { run: Run; progress: Record<string, number>; onOpen: (index: number) => void; onReuse: () => void }) {
  const kind = KIND_LABEL[run.kind]
  const wide = run.aspect === "16:9"
  return (
    <section data-run={run.id} aria-label={run.prompt} className="flex scroll-mt-4 flex-col gap-2.5">
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="line-clamp-2 text-label font-medium text-foreground">{run.prompt}</p>
          <div className="flex flex-wrap items-center gap-1">
            {kind && <Badge variant="ink">{kind}</Badge>}
            <Badge variant="secondary">{STYLES.find((s) => s.value === run.style)?.label}</Badge>
            <Badge variant="secondary">{run.aspect}</Badge>
          </div>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Reuse prompt" onClick={onReuse} className="hit-area text-ink-3 hover:text-foreground">
          <RotateCcwIcon aria-hidden />
        </Button>
      </div>
      <div className={cn("grid gap-2", wide ? "grid-cols-1 @lg:grid-cols-2" : "grid-cols-2 @2xl:grid-cols-4")}>
        {run.images.map((image, index) => {
          const p = progress[image.id] ?? 1
          return (
            <GenerationCard
              key={image.id}
              src={paint(run.prompt, image.seed, run.style, run.aspect)}
              alt={`${run.prompt}, image ${index + 1}`}
              progress={p}
              label="Open"
              onGenerate={() => onOpen(index)}
              onClick={(event) => {
                if (p >= 1 && event.target === event.currentTarget) onOpen(index)
              }}
              className={cn("h-auto w-full cursor-zoom-in rounded-md data-loading:cursor-progress", ASPECT_CLASS[run.aspect])}
            />
          )
        })}
      </div>
    </section>
  )
}

function ImageStudio({ sessions: initial = SESSIONS, defaultStyle = "cinematic", defaultAspect = "1:1", className, ...props }: ImageStudioProps) {
  const reduce = useReducedMotion()
  const [sessions, setSessions] = React.useState(initial)
  const [activeId, setActiveId] = React.useState(initial[0]?.id ?? "")
  const [draft, setDraft] = React.useState("")
  const [aspect, setAspect] = React.useState<Aspect>(defaultAspect)
  const [style, setStyle] = React.useState<Style>(defaultStyle)
  const [count, setCount] = React.useState("4")
  const [progress, setProgress] = React.useState<Record<string, number>>({})
  const [viewing, setViewing] = React.useState<Viewing | null>(null)
  const [historyOpen, setHistoryOpen] = React.useState(false)
  const focusRun = React.useRef<string>(undefined)
  const seq = React.useRef(0)
  const scroller = React.useRef<HTMLDivElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)

  const session = sessions.find((s) => s.id === activeId) ?? sessions[0]
  const busy = Object.keys(progress).length > 0
  const durations = React.useMemo(() => {
    const map: Record<string, number> = {}
    for (const s of sessions) for (const run of s.runs) for (const image of run.images) map[image.id] = image.ms
    return map
  }, [sessions])

  React.useEffect(() => {
    if (!busy) return
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next: Record<string, number> = {}
        for (const [id, value] of Object.entries(prev)) {
          const v = value + TICK_MS / (durations[id] ?? 3400)
          if (v < 1) next[id] = v
        }
        return next
      })
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [busy, durations])

  // Scrolls to a run once the render that adds or reveals it has committed.
  React.useEffect(() => {
    if (!focusRun.current) return
    const sc = scroller.current
    const run = sc?.querySelector<HTMLElement>(`[data-run="${CSS.escape(focusRun.current)}"]`)
    // Scroll only the run list: scrollIntoView would also scroll the page around the template.
    if (sc && run) sc.scrollTo({ top: sc.scrollTop + run.getBoundingClientRect().top - sc.getBoundingClientRect().top, behavior: reduce ? "auto" : "smooth" })
    focusRun.current = undefined
  })

  const addRun = (run: Run) => {
    const title = run.prompt.split(/\s+/).slice(0, 4).join(" ")
    setSessions((prev) =>
      prev.map((s) => (s.id === session.id ? { ...s, title: s.runs.length ? s.title : title, runs: [...s.runs, run] } : s))
    )
    setProgress((prev) => ({ ...prev, ...Object.fromEntries(run.images.map((image) => [image.id, 0])) }))
    focusRun.current = run.id
  }

  const nextId = () => `n${++seq.current}`

  const generate = (text: string) => {
    const prompt = text.trim()
    if (!prompt || busy) return
    addRun(makeRun(nextId(), prompt, aspect, style, Number(count)))
    setDraft("")
  }

  // Stop keeps the images that finished and drops the ones still forming.
  const stop = () => {
    const pending = new Set(Object.keys(progress))
    setSessions((prev) =>
      prev.map((s) => ({
        ...s,
        runs: s.runs.map((run) => ({ ...run, images: run.images.filter((image) => !pending.has(image.id)) })).filter((run) => run.images.length > 0),
      }))
    )
    setProgress({})
  }

  const newSession = () => {
    const id = nextId()
    setSessions((prev) => [{ id, title: "Untitled session", when: "Now", runs: [] }, ...prev])
    setActiveId(id)
    setHistoryOpen(false)
  }

  const selectSession = (sessionId: string, runId?: string) => {
    setActiveId(sessionId)
    setHistoryOpen(false)
    if (runId) focusRun.current = runId
    else scroller.current?.scrollTo({ top: 0 })
  }

  const reuse = (run: Run) => {
    setDraft(run.prompt)
    setAspect(run.aspect)
    setStyle(run.style)
  }

  const history = (
    <ImageStudioHistory sessions={sessions} activeId={session.id} onSelect={selectSession} onNewSession={newSession} />
  )

  return (
    <div ref={rootRef} data-slot="image-studio" className={cn("@container/studio relative flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <aside aria-label="History" className="hidden w-64 shrink-0 bg-stage @2xl/studio:flex @2xl/studio:flex-col">
        {history}
      </aside>
      <div className="@container flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1 pr-3 pl-2 shadow-[inset_0_-1px_0_var(--border)] @md/studio:px-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open history"
            onClick={() => setHistoryOpen(true)}
            className="text-ink-3 hover:text-foreground @2xl/studio:hidden"
          >
            <GalleryVerticalEndIcon aria-hidden />
          </Button>
          <span className="min-w-0 flex-1 truncate px-1 text-label font-medium text-foreground">{session.title}</span>
          <Button size="sm" onClick={newSession} className="@2xl/studio:hidden">
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New
          </Button>
        </header>

        <div ref={scroller} className="@container min-h-0 flex-1 overflow-y-auto">
          {session.runs.length === 0 ? (
            <div className="mx-auto flex h-full max-w-[680px] flex-col items-center justify-center gap-3 px-4 pb-8 text-center">
              <h2 className="font-display text-heading font-medium text-foreground">Describe an image</h2>
              <p className="text-prose text-balance text-muted-foreground">Pick a ratio, a style and how many takes, then send. Images draw locally from your words.</p>
              <Suggestions items={PROMPT_IDEAS} onSelect={generate} className="justify-center pt-1" />
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-3 py-4 @md:px-5">
              {session.runs.map((run) => (
                <RunRow
                  key={run.id}
                  run={run}
                  progress={progress}
                  onOpen={(index) => setViewing({ run, index })}
                  onReuse={() => reuse(run)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mx-auto flex w-full max-w-[960px] shrink-0 flex-col gap-1.5 px-3 pt-2 @md:px-5 pb-[max(env(safe-area-inset-bottom),12px)]">
          <Composer
            value={draft}
            onValueChange={setDraft}
            onSubmit={generate}
            onStop={stop}
            status={busy ? "streaming" : "idle"}
            placeholder="Describe an image"
          />
          <ComposerPanel className="px-2">
            <ComposerPanelGroup>
              <ComposerPanelChip
                icon={<RatioIcon />}
                options={ASPECTS}
                value={aspect}
                onValueChange={(v) => setAspect(v as Aspect)}
                menuLabel="Aspect ratio"
                aria-label="Aspect ratio"
              />
              <ComposerPanelChip
                icon={<PaletteIcon />}
                options={STYLES}
                value={style}
                onValueChange={(v) => setStyle(v as Style)}
                menuLabel="Style"
                aria-label="Style"
              />
              <ComposerPanelChip
                icon={<ImagesIcon />}
                options={COUNTS}
                value={count}
                onValueChange={setCount}
                menuLabel="Images per prompt"
                aria-label="Images per prompt"
              />
            </ComposerPanelGroup>
          </ComposerPanel>
        </div>
      </div>

      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent container={rootRef} side="left" showCloseButton={false} className="gap-0 overflow-hidden bg-stage p-0 data-[side=left]:w-72 data-[side=left]:max-w-[calc(100%-1rem)]">
          <SheetHeader className="sr-only">
            <SheetTitle>History</SheetTitle>
            <SheetDescription>Past prompts grouped by session.</SheetDescription>
          </SheetHeader>
          {history}
        </SheetContent>
      </Sheet>

      <ImageStudioViewer
        container={rootRef}
        viewing={viewing}
        onClose={() => setViewing(null)}
        onVary={({ run }) => {
          setViewing(null)
          addRun(makeRun(nextId(), run.prompt, run.aspect, run.style, run.images.length, "vary"))
        }}
        onUpscale={({ run, index }) => {
          setViewing(null)
          addRun(makeRun(nextId(), run.prompt, run.aspect, run.style, 1, "upscale", run.images[index].seed))
        }}
      />
    </div>
  )
}

export { ImageStudio }
export type { ImageStudioProps }
