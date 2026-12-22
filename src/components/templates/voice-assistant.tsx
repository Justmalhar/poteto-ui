"use client"

import * as React from "react"
import { AudioLinesIcon, CaptionsIcon, CaptionsOffIcon, ChevronDownIcon, MessageSquareTextIcon, MicIcon, MicOffIcon, PhoneOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { VoiceInput } from "@/components/ai/voice-input"
import { useVoiceSession, type VoicePhase } from "@/components/templates/use-voice-session"
import { VOICES, type Voice } from "@/components/templates/voice-assistant-data"
import { VoiceOrb } from "@/components/ai/voice-orb"
import { VoiceCaptions, VoiceThread } from "@/components/templates/voice-assistant-transcript"

type Mode = "voice" | "text"

const STATUS: Record<VoicePhase, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  ended: "Call ended",
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
const onPill = (target: EventTarget) => target instanceof Element && target.closest("[data-slot=voice-input] [data-phase]") !== null

function VoicePicker({ voice, onVoiceChange }: { voice: string; onVoiceChange: (id: string) => void }) {
  const current = VOICES.find((v) => v.id === voice) ?? VOICES[0]
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="sm" aria-label={`Voice, ${current.name}`} className="text-ink-64 hover:text-foreground">
            <AudioLinesIcon aria-hidden data-icon="inline-start" />
            {current.name}
            <ChevronDownIcon aria-hidden data-icon="inline-end" className="opacity-70" />
          </Button>
        }
      />
      <PopoverContent align="end" className="w-64 gap-2 p-2">
        <PopoverTitle className="px-2 pt-1 text-ui text-muted-foreground">Voice</PopoverTitle>
        <RadioGroup value={voice} onValueChange={(v) => onVoiceChange(String(v))} className="gap-0.5" aria-label="Voice">
          {VOICES.map((v: Voice) => (
            <Label
              key={v.id}
              className="flex h-auto cursor-pointer items-center gap-3 rounded-sm px-2 py-2 transition-colors duration-[160ms] hover:bg-wash has-data-checked:bg-wash-on"
            >
              <RadioGroupItem value={v.id} />
              <span className="flex min-w-0 flex-col">
                <span className="text-ui font-medium text-foreground">{v.name}</span>
                <span className="truncate text-caption font-normal text-muted-foreground">{v.description}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  )
}

type VoiceAssistantProps = React.ComponentProps<"div"> & {
  defaultMode?: Mode
  defaultVoice?: string
  defaultCaptions?: boolean
}

function VoiceAssistant({ defaultMode = "voice", defaultVoice = VOICES[0].id, defaultCaptions = true, className, ...props }: VoiceAssistantProps) {
  const session = useVoiceSession()
  const [mode, setMode] = React.useState<Mode>(defaultMode)
  const [voice, setVoice] = React.useState(defaultVoice)
  const [captions, setCaptions] = React.useState(defaultCaptions)
  const [muted, setMuted] = React.useState(false)
  const { phase } = session
  const ended = phase === "ended"
  const status = muted && phase === "idle" ? "Muted" : STATUS[phase]

  const toggleMute = () => {
    if (!muted) session.cancel()
    setMuted(!muted)
  }

  return (
    <div data-slot="voice-assistant" className={cn("@container/voice flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center gap-2 px-2 @md/voice:px-3">
        <ToggleGroup value={[mode]} onValueChange={(v: string[]) => v[0] && setMode(v[0] as Mode)} aria-label="Mode">
          <ToggleGroupItem value="voice" aria-label="Voice mode">
            <AudioLinesIcon aria-hidden />
            <span className="hidden @sm/voice:inline">Voice</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="text" aria-label="Text mode">
            <MessageSquareTextIcon aria-hidden />
            <span className="hidden @sm/voice:inline">Text</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <span className="min-w-0 flex-1" />
        <span className="text-caption text-muted-foreground tabular-nums" aria-label={`Call time ${clock(session.seconds)}`}>
          {clock(session.seconds)}
        </span>
        <VoicePicker voice={voice} onVoiceChange={setVoice} />
      </header>

      {mode === "text" ? (
        <VoiceThread lines={session.lines} phase={phase} onSend={session.send} onStop={session.stop} onVoice={() => setMode("voice")} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center gap-4 pb-[max(env(safe-area-inset-bottom),16px)]">
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-4 pt-2">
            <VoiceOrb state={phase} muted={muted} className="w-[min(46cqw,220px)] max-h-[70%] shrink-0" />
            <p role="status" className={cn("h-5 text-label font-medium text-muted-foreground", phase === "thinking" && "text-shimmer")}>
              {status}
            </p>
            <div aria-live="polite" className="-mt-4 flex h-[34%] min-h-0 w-full items-start">
              {captions && !ended && <VoiceCaptions lines={session.lines} />}
              {ended && (
                <div className="mx-auto flex flex-col items-center gap-3 px-5 pt-4 text-center">
                  <p className="text-prose text-balance text-muted-foreground">
                    {clock(session.seconds)} with {VOICES.find((v) => v.id === voice)?.name}. The transcript is saved in text mode.
                  </p>
                  <Button onClick={session.restart}>
                    <MicIcon aria-hidden data-icon="inline-start" />
                    Start a new call
                  </Button>
                </div>
              )}
            </div>
          </div>

          {!ended && (
            <div className="flex shrink-0 flex-col items-center gap-3 px-4">
              <VoiceInput
                playback={false}
                label={muted ? "Unmute to talk" : "Hold to talk"}
                inert={muted}
                className={cn("transition-opacity duration-[160ms] motion-reduce:transition-none", muted && "opacity-50")}
                onPointerDown={(event) => onPill(event.target) && session.listen()}
                onKeyDown={(event) => {
                  if ((event.key === " " || event.key === "Enter") && !event.repeat && onPill(event.target)) session.listen()
                }}
                onRecord={session.release}
                onDiscard={session.cancel}
                // A tap shorter than the pill's minimum closes it without onRecord; this tidies the half-heard line.
                onPointerUp={session.cancel}
                onKeyUp={session.cancel}
              />
              <div className="flex items-center gap-3">
                <Button
                  variant={muted ? "default" : "secondary"}
                  size="icon-lg"
                  aria-label="Mute"
                  aria-pressed={muted}
                  onClick={toggleMute}
                >
                  {muted ? <MicOffIcon aria-hidden /> : <MicIcon aria-hidden />}
                </Button>
                <Button
                  variant={captions ? "secondary" : "ghost"}
                  size="icon-lg"
                  aria-label="Captions"
                  aria-pressed={captions}
                  onClick={() => setCaptions(!captions)}
                  className={cn(!captions && "shadow-ring")}
                >
                  {captions ? <CaptionsIcon aria-hidden /> : <CaptionsOffIcon aria-hidden />}
                </Button>
                <Button variant="destructive" size="icon-lg" aria-label="End call" onClick={session.end}>
                  <PhoneOffIcon aria-hidden />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { VoiceAssistant }
export type { VoiceAssistantProps }
