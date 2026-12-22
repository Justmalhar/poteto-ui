"use client"

import * as React from "react"
import { PlayIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "@/components/ui/code-block"
import { CopyButton } from "@/components/ui/copy-button"
import { LabelSwap } from "@/components/ui/label-swap"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Message } from "@/components/ai/message"
import { StreamingText } from "@/components/ai/streaming-text"
import { TerminalBlock, type TerminalLine } from "@/components/ai/terminal-block"
import { CopyCommand } from "@/components/sections/cta-section-command"
import { SECTION_COLUMN, SECTION_PAD, SectionActions, SectionIntro, type SectionAction } from "@/components/sections/marketing-copy"
import {
  QUICKSTART_ANSWER,
  QUICKSTART_LANGUAGES,
  QUICKSTART_OUTCOMES,
  QUICKSTART_PROMPT,
  SAMPLE_LOG,
  sampleRun,
  type QuickstartEvent,
  type QuickstartLanguage,
  type QuickstartOutcome,
  type QuickstartRunner,
} from "@/components/sections/quickstart-section-data"

type QuickstartSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  languages?: QuickstartLanguage[]
  outcomes?: QuickstartOutcome[]
  defaultOutcome?: string
  /** The question the code asks, shown above the answer. */
  prompt?: string
  /** The finished answer shown before anyone presses Run. */
  answer?: string
  /** Yields what the run prints, writes and ends with. Stop aborts the signal. */
  onRun?: QuickstartRunner
  primaryAction?: SectionAction | null
  secondaryAction?: SectionAction | null
}

type Phase = "sending" | "streaming" | "done" | "error" | "stopped"
type Run = { phase: Phase; log: TerminalLine[]; text: string; seconds?: number }

const STARTED: Run = { phase: "sending", log: [], text: "" }

function reduceRun(run: Run, event: QuickstartEvent | { type: "start" | "stop" }): Run {
  switch (event.type) {
    case "start":
      return STARTED
    case "log":
      return { ...run, log: [...run.log, event.line] }
    case "text":
      return { ...run, phase: "streaming", text: run.text + event.text }
    case "done":
      return { ...run, phase: "done", seconds: event.seconds }
    case "error":
      return { ...run, phase: "error", seconds: event.seconds }
    case "stop":
      return { ...run, phase: "stopped", log: [...run.log, { text: "Stopped", tone: "muted" }] }
  }
}

const LANGUAGE_KEY = "poteto-quickstart-language"
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

// Private windows can refuse storage, so this visit's choice is kept in memory too.
let chosen: string | null = null
function readLanguage() {
  if (chosen) return chosen
  try {
    return window.localStorage.getItem(LANGUAGE_KEY)
  } catch {
    return null
  }
}

function saveLanguage(id: string) {
  chosen = id
  try {
    window.localStorage.setItem(LANGUAGE_KEY, id)
  } catch {}
  listeners.forEach((listener) => listener())
}

function LiveCode({ language, phase }: { language: QuickstartLanguage; phase: Phase }) {
  const lines = useHighlightedCode(language.code, language.highlight)
  const [from, to] = phase === "sending" ? language.request : phase === "streaming" ? language.stream : [0, 0]
  return (
    <CodeBlock className="h-full">
      <CodeBlockContent aria-label={language.filename} className="py-4">
        {lines.map((line, index) => (
          <CodeBlockLine
            key={index}
            variant={index + 1 >= from && index + 1 <= to ? "highlighted" : "default"}
            className="transition-colors duration-[220ms] data-[variant=highlighted]:bg-rule motion-reduce:transition-none"
          >
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

const SLAB = "min-w-0 rounded-lg bg-card"

function QuickstartSection({
  eyebrow = "Quickstart",
  title = "Your first answer in one file.",
  description = "Works with the OpenAI SDK you already have. Press Run to watch it, no key needed.",
  languages = QUICKSTART_LANGUAGES,
  outcomes = QUICKSTART_OUTCOMES,
  defaultOutcome = outcomes[0]?.id,
  prompt = QUICKSTART_PROMPT,
  answer = QUICKSTART_ANSWER,
  onRun = sampleRun,
  primaryAction = { label: "Get an API key", href: "#" },
  secondaryAction = { label: "Read the docs", href: "#" },
  className,
  ...props
}: QuickstartSectionProps) {
  const id = React.useId()
  const stored = React.useSyncExternalStore(subscribe, readLanguage, () => null)
  const language = languages.find((item) => item.id === stored) ?? languages[0]
  const [outcomeId, setOutcomeId] = React.useState(defaultOutcome)
  const outcome = outcomes.find((item) => item.id === outcomeId) ?? outcomes[0]
  const [run, dispatch] = React.useReducer(reduceRun, { phase: "done", log: SAMPLE_LOG, text: answer, seconds: 1.6 })
  const runButton = React.useRef<HTMLButtonElement>(null)
  const controller = React.useRef<AbortController>(null)
  const busy = run.phase === "sending" || run.phase === "streaming"

  React.useEffect(() => () => controller.current?.abort(), [])

  const start = async (next = outcome, using = language) => {
    controller.current?.abort()
    const { signal } = (controller.current = new AbortController())
    dispatch({ type: "start" })
    try {
      for await (const event of onRun({ language: using, outcome: next }, signal)) {
        if (signal.aborted) return
        dispatch(event)
      }
    } catch (reason) {
      if (signal.aborted) return
      dispatch({ type: "log", line: { text: reason instanceof Error ? reason.message : "The request failed", tone: "error" } })
      dispatch({ type: "error" })
    }
  }
  const stop = () => {
    controller.current?.abort()
    dispatch({ type: "stop" })
  }
  const pick = (next: QuickstartOutcome) => {
    setOutcomeId(next.id)
    void start(next)
  }
  const good = outcomes.find((item) => !item.fix)

  return (
    <section data-slot="quickstart-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        <Tabs
          value={language.id}
          onValueChange={(value) => {
            const next = languages.find((item) => item.id === value)
            if (!next) return
            saveLanguage(next.id)
            if (busy) void start(outcome, next)
          }}
          className="mt-12 grid w-full grid-cols-1 gap-2 rounded-xl bg-stage p-2 @3xl:mt-16 @4xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
        >
          <div className={cn(SLAB, "flex flex-col p-1.5")}>
            <div className="flex items-center justify-between gap-2 p-1.5 pb-3">
              <TabsList aria-label="Language">
                {languages.map((item) => (
                  <TabsTrigger key={item.id} value={item.id}>
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <CopyButton value={language.code} aria-label={`Copy ${language.filename}`} size="icon" />
            </div>
            <CopyCommand command={language.install} className="mb-1.5 min-h-11 max-w-none rounded-md bg-wash pl-3 shadow-none" />
            <TabsContent value={language.id} className="rounded-md">
              <LiveCode language={language} phase={run.phase} />
            </TabsContent>
          </div>

          <div className={cn(SLAB, "flex flex-col gap-4 p-1.5")}>
            <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 pb-0">
              <ToggleGroup
                aria-label="Outcome to try"
                value={[outcome.id]}
                onValueChange={([value]) => {
                  const next = outcomes.find((item) => item.id === value)
                  if (next) pick(next)
                }}
              >
                {outcomes.map((item) => (
                  <ToggleGroupItem key={item.id} value={item.id}>
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Button ref={runButton} className="w-full @md:w-auto" onClick={() => (busy ? stop() : void start())}>
                {busy ? <SquareIcon data-icon="inline-start" aria-hidden className="size-3! fill-current" /> : <PlayIcon data-icon="inline-start" aria-hidden className="size-3.5 fill-current" />}
                <LabelSwap value={busy ? "stop" : "run"} labels={{ run: "Run", stop: "Stop" }} />
              </Button>
            </div>
            <TerminalBlock
              command={language.command}
              lines={run.log}
              status={busy ? "running" : run.phase === "done" ? "ok" : "error"}
              exitCode={run.phase === "stopped" ? 130 : undefined}
              duration={run.seconds}
              className="min-h-[136px]"
            />
            {/* Tall enough for the longest answer or fix, so the section keeps its height through a run. */}
            <div className="flex min-h-[230px] flex-col gap-4 px-3 pb-3">
              <Message role="user" animate={false}>
                {prompt}
              </Message>
              {run.phase === "error" ? (
                <div role="alert" className="flex flex-col items-start gap-2 animate-in fade-in duration-[220ms] motion-reduce:animate-none">
                  <p className="text-title font-medium">{outcome.fix?.title ?? "The run did not finish"}</p>
                  <p className="text-label font-normal text-pretty text-muted-foreground">{outcome.fix?.description ?? "Check the log above, then run it again."}</p>
                  {outcome.fix?.command && <CopyCommand command={outcome.fix.command} className="min-h-11 max-w-none rounded-md pl-3" />}
                  {outcome.fix && good && (
                    <Button variant="secondary" className="mt-1" onClick={() => {
                      // This button leaves with the error, so focus goes to the one that can stop the new run.
                      runButton.current?.focus({ preventScroll: true })
                      pick(good)
                    }}>
                      Run it fixed
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  {run.text ? (
                    <StreamingText text={run.text} streaming={run.phase === "streaming"} />
                  ) : (
                    <p className="text-prose font-normal text-muted-foreground">{run.phase === "stopped" ? "Nothing arrived before you stopped it." : "Waiting for the first word"}</p>
                  )}
                </>
              )}
            </div>
          </div>
        </Tabs>
        <SectionActions primary={primaryAction} secondary={secondaryAction} className="mt-10" />
      </div>
    </section>
  )
}

export { QuickstartSection, QUICKSTART_LANGUAGES, QUICKSTART_OUTCOMES, sampleRun }
export type { QuickstartSectionProps, QuickstartEvent, QuickstartLanguage, QuickstartOutcome, QuickstartRunner }
