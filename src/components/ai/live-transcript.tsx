"use client"

import * as React from "react"
import { MicIcon, MicOffIcon, PhoneOffIcon, SignalLowIcon, WifiOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InlineEdit } from "@/components/ui/inline-edit"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { VoiceOrb, type VoiceOrbState } from "@/components/ai/voice-orb"

type TranscriptSpeech = {
  id: string
  kind?: "speech"
  speaker: "you" | "assistant"
  /** Words that will not change any more. */
  text: string
  /** Words the recognizer may still change. Leave it out once the line is final. */
  tentative?: string
  /** How many characters of text were played before the caller cut in. The rest was never heard. */
  heard?: number
  /** The line dropped or the microphone closed in the middle of the sentence. */
  cutOff?: boolean
  /** Words the recognizer is not sure about, such as names. Each one can be corrected in place. */
  unsure?: string[]
}

type TranscriptTool = { id: string; kind: "tool"; label: string; status: Status; detail?: string }

type TranscriptEntry = TranscriptSpeech | TranscriptTool

type CallState = "live" | "slow" | "reconnecting" | "ended"

type LiveTranscriptProps = Omit<React.ComponentProps<"div">, "children"> & {
  entries: TranscriptEntry[]
  /** Who is on the line, such as "Rosa, Casa Lume". */
  name: string
  /** What the assistant is doing right now. */
  voice: Extract<VoiceOrbState, "idle" | "listening" | "thinking" | "speaking">
  call?: CallState
  muted?: boolean
  /** Seconds since the call started. */
  seconds?: number
  /** Seconds between the end of a question and the first word of the answer. Shown when the line is slow. */
  delay?: number
  /** Voice level from 0 to 1. */
  level?: number
  /** Which finished lines a screen reader reads out. The assistant already speaks, so by default it only confirms what it heard from you. */
  announce?: "you" | "all" | "off"
  onMutedChange?: (muted: boolean) => void
  onEnd?: () => void
  /** Say the part of an interrupted answer that was never heard. */
  onSayRest?: (id: string) => void
  onCorrect?: (id: string, from: string, to: string) => void
}

const VOICE = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" } as const

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
const isTool = (entry: TranscriptEntry): entry is TranscriptTool => entry.kind === "tool"
const wordsIn = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

function callLine(call: CallState, muted: boolean, voice: LiveTranscriptProps["voice"], delay?: number) {
  if (call === "ended") return { text: "Call ended", icon: PhoneOffIcon }
  if (call === "reconnecting") return { text: "Reconnecting. What you say now is lost.", icon: WifiOffIcon, warn: true }
  if (muted) return { text: "Muted. You are not heard.", icon: MicOffIcon, warn: true }
  if (call === "slow") return { text: delay ? `Slow line. Answers take about ${delay.toFixed(1)}s.` : "Slow line. Answers take longer.", icon: SignalLowIcon, warn: true }
  return { text: VOICE[voice] }
}

function Words({ entry, onCorrect }: { entry: TranscriptSpeech; onCorrect?: LiveTranscriptProps["onCorrect"] }) {
  const { id, text, unsure, tentative } = entry
  if (!unsure?.length || tentative || !onCorrect) return text
  const parts = text.split(new RegExp(`(${unsure.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`))
  return parts.map((part, index) =>
    index % 2 ? (
      <InlineEdit
        key={index}
        value={part}
        label="Word"
        onSave={(next) => {
          onCorrect(id, part, next)
          // The word is plain text again once the host takes the correction, so its line gets the focus.
          const line = document.activeElement?.closest<HTMLElement>("[data-slot=thread-item], [data-message-id]")?.querySelector<HTMLElement>("p[tabindex]")
          requestAnimationFrame(() => document.activeElement === document.body && line?.focus({ preventScroll: true }))
        }}
        className="-my-0.5 inline-flex align-baseline underline decoration-ink-3 decoration-dotted underline-offset-4"
      />
    ) : (
      part
    )
  )
}

function SpeechLine({ entry, name, ended, onSayRest, onCorrect }: { entry: TranscriptSpeech; name: string; ended: boolean } & Pick<LiveTranscriptProps, "onSayRest" | "onCorrect">) {
  const { id, speaker, text, tentative, heard, cutOff } = entry
  const cut = heard !== undefined && heard < text.length ? heard : undefined
  const missed = cut === undefined ? 0 : wordsIn(text.slice(cut))
  return (
    <div className="grid gap-x-4 gap-y-0.5 @md:grid-cols-[5.5rem_minmax(0,1fr)]">
      <span className="truncate text-caption text-muted-foreground @md:text-right @md:leading-6">{speaker === "you" ? "You" : name}</span>
      <div className="min-w-0">
        <p tabIndex={-1} className={cn("rounded-xs text-prose wrap-break-word outline-none focus-visible:shadow-focus", speaker === "assistant" ? "text-foreground" : "text-ink-2")}>
          {cut === undefined ? <Words entry={entry} onCorrect={onCorrect} /> : text.slice(0, cut)}
          {tentative && (
            <span className="text-muted-foreground">
              {text && !/\s$/.test(text) && " "}
              {tentative}
            </span>
          )}
          {cut !== undefined && (
            <>
              {" "}
              <span className="sr-only">Not heard: </span>
              <s className="text-muted-foreground decoration-ink-3">{text.slice(cut).trimStart()}</s>
            </>
          )}
        </p>
        {cut !== undefined && (
          <p className="flex min-h-7 flex-wrap items-center gap-x-2 text-caption text-muted-foreground">
            You cut in. {missed === 1 ? "1 word was" : `${missed} words were`} not spoken.
            {onSayRest && !ended && (
              <Button variant="ghost" size="xs" className="-ml-1 text-foreground" onClick={() => onSayRest(id)}>
                Say the rest
              </Button>
            )}
          </p>
        )}
        {cutOff && <p className="pt-0.5 text-caption text-muted-foreground">Cut off here. The rest was not recorded.</p>}
      </div>
    </div>
  )
}

function LiveTranscript({
  entries,
  name,
  voice,
  call = "live",
  muted = false,
  seconds,
  delay,
  level,
  announce = "you",
  onMutedChange,
  onEnd,
  onSayRest,
  onCorrect,
  className,
  ...props
}: LiveTranscriptProps) {
  const ended = call === "ended"
  const { text: status, icon: Icon, warn } = callLine(call, muted, voice, delay)
  const alert = call !== "live" || muted ? status : ""
  const short = name.split(",")[0]
  // One line, once, when it is final. Words that may still change are never read out.
  const last = entries.findLast((entry): entry is TranscriptSpeech => !isTool(entry) && !entry.tentative && (announce === "all" || entry.speaker === "you"))
  const spoken = announce === "off" || !last ? "" : `${last.speaker === "you" ? "You" : short}: ${last.text.slice(0, last.heard)}`

  const line = (
    <span className="flex min-w-0 items-start gap-1.5">
      {Icon && <Icon aria-hidden strokeWidth={2} className={cn("mt-px size-3.5 shrink-0", warn && "text-warn")} />}
      {status}
    </span>
  )

  return (
    <div data-slot="live-transcript" data-call={call} className={cn("@container flex size-full min-h-0 flex-col", className)} {...props}>
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-3 pb-2">
        <VoiceOrb state={ended ? "ended" : call === "reconnecting" ? "thinking" : voice} muted={muted} level={level} className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-label font-medium">{name}</h3>
          <p className={cn("text-ui text-muted-foreground", warn && "hidden @md:flex")}>{line}</p>
        </div>
        {seconds !== undefined && <span className="text-caption text-muted-foreground tabular-nums">{clock(seconds)}</span>}
        {!ended && onMutedChange && (
          <Button variant="secondary" size="icon" aria-label="Mute" aria-pressed={muted} onClick={() => onMutedChange(!muted)} className={cn(muted && "bg-primary text-primary-foreground hover:bg-primary")}>
            {muted ? <MicOffIcon aria-hidden /> : <MicIcon aria-hidden />}
          </Button>
        )}
        {!ended && onEnd && (
          <Button variant="destructive" size="icon" aria-label="End call" onClick={onEnd}>
            <PhoneOffIcon aria-hidden />
          </Button>
        )}
        {/* A narrow header has no room for a sentence beside the buttons, so trouble gets its own line. */}
        {warn && <p className="flex basis-full text-ui text-muted-foreground @md:hidden">{line}</p>}
      </header>
      <span role="status" className="sr-only">{alert}</span>
      <span role="log" className="sr-only">{last && <span key={last.id}>{spoken}</span>}</span>
      <Thread className="min-h-0 flex-1" contentClassName="pt-4">
        {/* The thread is a live region. This keeps it from reading every guess the recognizer makes. */}
        <div aria-live="off" className="flex flex-col gap-4">
          {entries.map((entry) => (
            <ThreadItem key={entry.id} messageId={entry.id} className="motion-safe:animate-in motion-safe:duration-[220ms] motion-safe:fade-in-0">
              {isTool(entry) ? (
                <div className="grid gap-x-4 @md:grid-cols-[5.5rem_minmax(0,1fr)]">
                  <p className="flex min-w-0 items-start gap-2 text-ui @md:col-start-2">
                    <StatusIcon status={entry.status} className="size-4" />
                    <span className="min-w-0 font-medium">
                      {entry.label}
                      {entry.detail && <span className="block font-normal text-muted-foreground">{entry.detail}</span>}
                    </span>
                  </p>
                </div>
              ) : (
                <SpeechLine entry={entry} name={short} ended={ended} onSayRest={onSayRest} onCorrect={onCorrect} />
              )}
            </ThreadItem>
          ))}
        </div>
      </Thread>
    </div>
  )
}

export { LiveTranscript }
export type { LiveTranscriptProps, TranscriptEntry, TranscriptSpeech, TranscriptTool, CallState }
