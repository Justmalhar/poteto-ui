"use client"

import * as React from "react"
import { CodeIcon, PauseIcon, PlayIcon, Table2Icon, Volume2Icon, VolumeXIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Slider } from "@/components/ui/slider"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type ReadAloudSpeech = {
  id: string
  kind?: "speech"
  text: string
  as?: "p" | "h3"
  /** The voice for this part. Leave it out while it is being made. words holds the second each word starts, if the voice service sends that. */
  audio?: { src: string; duration: number; words?: number[] }
  /** The voice for this part could not be made. Turn it off again while you retry. */
  failed?: boolean
}

type ReadAloudSkip = {
  id: string
  kind: "code" | "table"
  /** What is passed over, such as "Code, 6 lines". */
  label: string
  content: React.ReactNode
}

type ReadAloudPart = ReadAloudSpeech | ReadAloudSkip
type ReadAloudVoice = { id: string; name: string; description?: string }

type ReadAloudProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The answer in reading order. */
  parts: ReadAloudPart[]
  /** More parts are still being written. */
  streaming?: boolean
  /** Read parts without audio with the browser's own voice. */
  device?: boolean
  /** Why nothing can be read, in plain words. */
  unavailable?: string
  voices?: ReadAloudVoice[]
  voiceId?: string
  onVoiceChange?: (id: string) => void
  /** Make the voice for one part again. */
  onRetry?: (id: string) => void
  /** Where the reader left off last time. */
  defaultPlace?: { part: string; word: number }
}

type Playing = "idle" | "loading" | "playing" | "paused" | "waiting" | "failed"

const RATES = [0.8, 1, 1.25, 1.5, 2]
const CHARS_PER_SECOND = 15
const SKIP_ICON = { code: CodeIcon, table: Table2Icon }

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
const isSpeech = (part: ReadAloudPart | undefined): part is ReadAloudSpeech => !!part && part.kind !== "code" && part.kind !== "table"
const wordsOf = (text: string) => Array.from(text.matchAll(/\S+/g), (match) => ({ text: match[0], at: match.index }))
const lengthOf = (part: ReadAloudPart) => (isSpeech(part) ? (part.audio?.duration ?? part.text.length / CHARS_PER_SECOND) : 0)

// The second each word starts. Without timings from the voice service, longer words take longer.
function startsOf(part: ReadAloudSpeech) {
  const { audio, text } = part
  return audio?.words ?? wordsOf(text).map((word) => (word.at / Math.max(1, text.length)) * lengthOf(part))
}

const noSubscribe = () => () => {}

// Browsers load their voices late and some have none, so this answers only once it knows.
function useDeviceVoice(wanted: boolean) {
  const supported = React.useSyncExternalStore(noSubscribe, () => "speechSynthesis" in window, () => true)
  const [ready, setReady] = React.useState<boolean>()
  React.useEffect(() => {
    if (!wanted || !supported) return
    const check = () => speechSynthesis.getVoices().length > 0 && setReady(true)
    const first = setTimeout(check)
    const last = setTimeout(() => setReady(speechSynthesis.getVoices().length > 0), 1500)
    speechSynthesis.addEventListener("voiceschanged", check)
    return () => {
      clearTimeout(first)
      clearTimeout(last)
      speechSynthesis.removeEventListener("voiceschanged", check)
    }
  }, [wanted, supported])
  return supported ? ready : false
}

const SpeechText = React.memo(function SpeechText({ part, index, word, state }: { part: ReadAloudSpeech; index: number; word: number; state: "off" | "read" | "now" | "next" }) {
  const Tag = part.as ?? "p"
  return (
    <Tag className={cn("text-pretty transition-colors duration-[220ms]", part.as === "h3" ? "text-title font-medium" : "text-prose", state === "next" && "text-muted-foreground")}>
      {wordsOf(part.text).map(({ text }, at) => (
        <React.Fragment key={at}>
          {at > 0 && " "}
          <span
            data-part={index}
            data-word={at}
            data-now={(state === "now" && at === word) || undefined}
            className={cn(
              "cursor-pointer rounded-xs box-decoration-clone transition-colors duration-[160ms] hover:bg-wash",
              state === "now" && at > word && "text-muted-foreground",
              state === "now" && at === word && "bg-foreground text-background shadow-[0_0_0_1px_var(--foreground)] hover:bg-foreground"
            )}
          >
            {text}
          </span>
        </React.Fragment>
      ))}
    </Tag>
  )
})

function ReadAloud({
  parts,
  streaming = false,
  device = false,
  unavailable,
  voices,
  voiceId,
  onVoiceChange,
  onRetry,
  defaultPlace,
  className,
  ...props
}: ReadAloudProps) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const toggle = React.useRef<HTMLButtonElement>(null)
  const listen = React.useRef<HTMLButtonElement>(null)
  // Each start gets a number, so events from a voice that was cut off are ignored.
  const run = React.useRef(0)
  const [place, setPlace] = React.useState(() => {
    const part = parts.findIndex(({ id }) => id === defaultPlace?.part)
    return part < 0 ? { part: 0, word: 0 } : { part, word: defaultPlace!.word }
  })
  const [playing, setPlaying] = React.useState<Playing>(defaultPlace ? "paused" : "idle")
  const [rate, setRate] = React.useState(1)
  const [drag, setDrag] = React.useState<number | null>(null)
  const hasAudio = parts.some((part) => isSpeech(part) && part.audio)
  const deviceReady = useDeviceVoice(device)
  const reason = unavailable ?? (device && !hasAudio && deviceReady === false ? "This browser has no voice to read with." : undefined)

  const silence = () => {
    run.current++
    audio.current?.pause()
    if ("speechSynthesis" in window) speechSynthesis.cancel()
  }

  const start = React.useEffectEvent((from: number, word: number, speed = rate) => {
    silence()
    let index = from
    while (index < parts.length && !isSpeech(parts[index])) index++
    const part = parts[index]
    const id = run.current
    if (!isSpeech(part)) {
      setPlace(streaming ? { part: index, word: 0 } : { part: 0, word: 0 })
      setPlaying(streaming ? "waiting" : "idle")
      return
    }
    setPlace({ part: index, word })
    if (part.failed) {
      setPlaying("failed")
      return
    }
    const player = audio.current
    if (part.audio && player) {
      setPlaying("loading")
      if (player.getAttribute("src") !== part.audio.src) player.src = part.audio.src
      player.currentTime = startsOf(part)[word] ?? 0
      player.defaultPlaybackRate = player.playbackRate = speed
      player.play().then(
        () => id === run.current && setPlaying("playing"),
        // The browser refuses sound that nobody asked for. The reader can press play.
        (error: DOMException) => id === run.current && error.name !== "AbortError" && setPlaying(error.name === "NotAllowedError" ? "paused" : "failed")
      )
      return
    }
    if (!device || !deviceReady) {
      setPlaying("waiting")
      return
    }
    const words = wordsOf(part.text)
    const offset = words[word]?.at ?? 0
    const speech = new SpeechSynthesisUtterance(part.text.slice(offset))
    speech.lang = document.documentElement.lang || "en"
    speech.rate = speed
    speech.onstart = () => id === run.current && setPlaying("playing")
    speech.onboundary = (event) => {
      if (id !== run.current || event.name === "sentence") return
      const at = words.findLastIndex((entry) => entry.at <= offset + event.charIndex)
      setPlace({ part: index, word: Math.max(word, at) })
    }
    speech.onend = () => id === run.current && next(index + 1)
    speech.onerror = () => id === run.current && setPlaying("failed")
    setPlaying("loading")
    speechSynthesis.speak(speech)
  })
  const next = (index: number) => start(index, 0)

  // Playback that ran ahead of the voice service goes on as soon as the part arrives.
  const wanted = parts[place.part]
  const arrived = playing === "waiting" && (isSpeech(wanted) ? !!wanted.audio || !!wanted.failed || (device && !!deviceReady) : !!wanted || !streaming)
  React.useEffect(() => {
    if (!arrived) return
    const timer = setTimeout(() => start(place.part, place.word))
    return () => clearTimeout(timer)
  }, [arrived, place])

  // A new voice takes over at the word the old one had reached.
  const src = isSpeech(wanted) ? wanted.audio?.src : undefined
  const swap = React.useEffectEvent(() => {
    if ((playing === "playing" || playing === "loading") && src && audio.current?.getAttribute("src") !== src) start(place.part, place.word)
  })
  React.useEffect(() => {
    const timer = setTimeout(swap)
    return () => clearTimeout(timer)
  }, [src])

  const track = React.useEffectEvent(() => {
    const part = parts[place.part]
    const now = audio.current?.currentTime
    if (!isSpeech(part) || !part.audio || now === undefined) return
    const word = Math.max(0, startsOf(part).findLastIndex((second) => second <= now + 0.02))
    if (word !== place.word) setPlace({ ...place, word })
  })
  React.useEffect(() => {
    if (playing !== "playing") return
    let frame = requestAnimationFrame(function loop() {
      track()
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  React.useEffect(() => {
    const player = audio.current
    return () => {
      player?.pause()
      if ("speechSynthesis" in window) speechSynthesis.cancel()
    }
  }, [])

  const before = (index: number) => parts.slice(0, index).reduce((sum, part) => sum + lengthOf(part), 0)
  const total = before(parts.length)
  const spot = isSpeech(wanted) ? before(place.part) + (startsOf(wanted)[place.word] ?? 0) : before(place.part)
  const time = drag ?? spot
  const active = playing !== "idle"
  const busy = playing === "playing" || playing === "loading" || playing === "waiting"

  const placeAt = (second: number) => {
    let left = second
    for (let index = 0; index < parts.length; index++) {
      const part = parts[index]
      if (!isSpeech(part)) continue
      const length = lengthOf(part)
      if (left < length) return { part: index, word: Math.max(0, startsOf(part).findLastIndex((start) => start <= left)) }
      left -= length
    }
    const last = parts.findLastIndex(isSpeech)
    return { part: last, word: Math.max(0, wordsOf((parts[last] as ReadAloudSpeech).text).length - 1) }
  }
  // Moving while paused stays paused.
  const move = (to: { part: number; word: number }) => {
    if (playing === "paused") setPlace(to)
    else start(to.part, to.word)
  }
  const pause = () => {
    silence()
    setPlaying("paused")
  }
  const close = () => {
    silence()
    setPlaying("idle")
    setPlace({ part: 0, word: 0 })
    requestAnimationFrame(() => listen.current?.focus())
  }

  const note: { status: Status; text: string } | null =
    playing === "failed"
      ? { status: "failed", text: "The voice for this part did not load." }
      : playing === "waiting"
        ? { status: "running", text: streaming && !isSpeech(wanted) ? "Caught up. Waiting for the answer to go on." : "Getting the voice for this part." }
        : null
  const voice = voices?.find(({ id }) => id === voiceId)

  return (
    <div data-slot="read-aloud" data-state={playing} className={cn("@container flex w-full min-w-0 flex-col gap-4", className)} {...props}>
      <audio
        ref={audio}
        preload="auto"
        className="hidden"
        onEnded={() => start(place.part + 1, 0)}
        onError={() => active && playing !== "paused" && setPlaying("failed")}
      />
      {reason ? (
        <p className="flex min-h-7 items-center gap-2 text-ui text-muted-foreground">
          <VolumeXIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          {reason}
        </p>
      ) : !active ? (
        <Button
          ref={listen}
          variant="secondary"
          size="sm"
          className="w-fit"
          disabled={!parts.some(isSpeech)}
          onClick={() => {
            start(0, 0)
            requestAnimationFrame(() => toggle.current?.focus())
          }}
        >
          <Volume2Icon aria-hidden data-icon="inline-start" />
          Listen
          <span className="font-normal text-muted-foreground tabular-nums">{clock(total / rate)}</span>
        </Button>
      ) : (
        <div role="group" aria-label="Read aloud" className="sticky top-2 z-10 flex animate-in flex-col rounded-[26px] bg-card p-2 shadow-float duration-[220ms] ease-out-soft fade-in-0 motion-reduce:animate-none">
          <div className="flex items-center gap-1">
            <Button ref={toggle} size="icon" aria-label={busy ? "Pause" : "Play"} onClick={() => (busy ? pause() : start(place.part, place.word))}>
              {busy ? <PauseIcon aria-hidden className="fill-current" /> : <PlayIcon aria-hidden className="translate-x-px fill-current" />}
            </Button>
            <div className="min-w-10 flex-1 px-2.5">
              <Slider
                aria-label="Position"
                min={0}
                max={Math.max(1, Math.round(total))}
                step={1}
                largeStep={15}
                value={Math.min(Math.round(time), Math.max(1, Math.round(total)))}
                getAriaValueText={(_, value) => `${clock(value)} of ${clock(total)}`}
                onValueChange={(value) => setDrag(value as number)}
                onValueCommitted={(value) => {
                  setDrag(null)
                  move(placeAt(value as number))
                }}
              />
            </div>
            <span className="shrink-0 px-1 text-caption text-muted-foreground tabular-nums">
              {clock(time)}
              <span className="hidden @sm:inline"> of {clock(total)}{streaming && " so far"}</span>
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" aria-label={`Speed, ${rate} times`} className="min-w-12 tabular-nums" />}>{rate}x</DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={rate}
                  onValueChange={(value: number) => {
                    setRate(value)
                    if (busy) start(place.part, place.word, value)
                  }}
                >
                  {RATES.map((value) => (
                    <DropdownMenuRadioItem key={value} value={value} className="tabular-nums">{value}x</DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {voices && voices.length > 1 && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="sm" aria-label={`Voice, ${voice?.name ?? "none"}`} className="hidden @md:inline-flex" />}>{voice?.name ?? "Voice"}</DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuRadioGroup value={voiceId} onValueChange={(value: string) => onVoiceChange?.(value)}>
                    {voices.map(({ id, name, description }) => (
                      <DropdownMenuRadioItem key={id} value={id}>
                        <span className="flex flex-col">
                          {name}
                          {description && <span className="text-caption font-normal text-muted-foreground">{description}</span>}
                        </span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button variant="ghost" size="icon" aria-label="Stop reading" className="text-ink-3 hover:text-foreground" onClick={close}>
              <XIcon aria-hidden />
            </Button>
          </div>
          {note && (
            <div className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 px-2.5 pt-1 text-ui text-muted-foreground">
              <StatusIcon aria-hidden status={note.status} />
              <span className="min-w-0 flex-1">{note.text}</span>
              {playing === "failed" && (
                <span className="flex gap-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (wanted) onRetry?.(wanted.id)
                      if (isSpeech(wanted) && wanted.failed) setPlaying("waiting")
                      else start(place.part, place.word)
                    }}
                  >
                    Try again
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => start(place.part + 1, 0)}>Skip it</Button>
                </span>
              )}
            </div>
          )}
        </div>
      )}
      <span role="status" className="sr-only">{active ? (note?.text ?? "") : ""}</span>
      <div
        className="flex flex-col gap-3"
        // Pressing a word is a shortcut for the position slider, which does the same from the keyboard.
        onClick={(event) => {
          const word = (event.target as HTMLElement).closest<HTMLElement>("[data-word]")
          if (!word || reason || !getSelection()?.isCollapsed) return
          const to = { part: Number(word.dataset.part), word: Number(word.dataset.word) }
          if (active) move(to)
          else start(to.part, to.word)
        }}
      >
        {parts.map((part, index) => {
          if (isSpeech(part)) {
            const now = index === place.part
            return <SpeechText key={part.id} part={part} index={index} word={now ? place.word : 0} state={!active ? "off" : now ? "now" : index < place.part ? "read" : "next"} />
          }
          const Icon = SKIP_ICON[part.kind]
          return (
            <div key={part.id} className="flex min-w-0 flex-col gap-1.5">
              {part.content}
              {active && (
                <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
                  <Icon aria-hidden className="size-3.5 text-ink-3" />
                  {part.label}, not read aloud
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export { ReadAloud }
export type { ReadAloudProps, ReadAloudPart, ReadAloudSpeech, ReadAloudSkip, ReadAloudVoice }
