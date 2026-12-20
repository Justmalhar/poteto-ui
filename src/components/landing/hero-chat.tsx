"use client"

import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { BookmarkPlusIcon, LineChartIcon, RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { Reasoning } from "@/components/ai/reasoning"
import { StreamingText } from "@/components/ai/streaming-text"
import { ToolCall } from "@/components/ai/tool-call"
import { StockCard } from "@/components/generative/stock-card"
import { snappy } from "./motion"
import { NVDA, span, wordsAt } from "./story-data"
import { usePlayhead } from "./use-playhead"

const QUESTION = "How did NVDA close today?"
const THOUGHTS = "They want today's close. Pull the quote and the last twelve sessions, then answer in one line with the card."
const ANSWER = "NVDA closed at $182.46, up 2.4%, near the top of its twelve day range."

// The script, in milliseconds from the moment the slab is in view.
const TYPE = [500, 1900] as const
const SEND = 2100
const THINK = [2400, 5000] as const
const QUOTE = [5200, 6600] as const
const CARD = 6900
const WRITE = [7300, 8900] as const
const END = 9200

const enter = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: snappy }

// The hero product: one chat slab on a stage well, playing a scripted reply once it is in view.
// The well grows from 0.96 to full size as it scrolls up into place.
export function HeroChat() {
  const reduce = useReducedMotion()
  const well = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: well, offset: ["start end", "start 0.3"] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1])
  const { ref, t, replay, done } = usePlayhead(END, 0.15)

  const typed = t < SEND ? QUESTION.slice(0, Math.round(span(t, ...TYPE) * QUESTION.length)) : ""
  const busy = t >= SEND && t < WRITE[1]

  return (
    <motion.div
      ref={well}
      style={reduce ? undefined : { scale }}
      className="rounded-[36px] bg-stage p-2 md:px-10 md:py-12 lg:py-16"
    >
      <div ref={ref} className="mx-auto flex h-[560px] w-full max-w-[960px] flex-col overflow-hidden rounded-xl bg-card md:h-[640px]">
        <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-5">
          <span className="text-ui font-medium">Assistant</span>
          <span className="text-caption text-muted-foreground">{done ? "Done" : busy ? "Working" : "Ready"}</span>
          <Button variant="ghost" size="sm" className="ml-auto text-ink-64" onClick={replay}>
            <RotateCcwIcon data-icon="inline-start" />
            Replay
          </Button>
        </div>

        {/* Newest at the bottom, older parts pushed up and faded at the top edge, like a thread pinned to its end. */}
        <div aria-live="polite" aria-busy={busy} className="mx-auto flex min-h-0 w-full max-w-[720px] flex-1 flex-col justify-end gap-5 overflow-hidden px-5 pt-6 mask-t-from-80%">
          {/* An earlier turn, so the slab reads as a thread in progress before the script starts; new parts push it up under the top fade. */}
          <motion.div layout="position" transition={snappy} className="flex flex-col gap-5">
            <Message role="user" animate={false}>
              Put NVDA and AMD on my watchlist.
            </Message>
            <Message role="assistant" animate={false}>
              <div className="flex flex-col gap-3">
                <ToolCall name="Add to watchlist" icon={<BookmarkPlusIcon />} description="NVDA, AMD" status="done" duration={0.4} />
                <p>Both are on your watchlist, with an alert for any move over 5% in a day.</p>
              </div>
            </Message>
          </motion.div>
          {t >= SEND && (
            <motion.div layout="position" transition={snappy}>
              <Message role="user">{QUESTION}</Message>
            </motion.div>
          )}
          {t >= THINK[0] && (
            <motion.div layout="position" transition={snappy}>
              <Message role="assistant" footer={t >= END ? <MessageActions content={ANSWER} reveal="always" /> : undefined}>
                <div className="flex flex-col gap-3">
                  <Reasoning streaming={t < THINK[1]} duration={3}>
                    {wordsAt(THOUGHTS, span(t, THINK[0], THINK[1] - 400))}
                  </Reasoning>
                  {t >= QUOTE[0] && (
                    <motion.div {...enter}>
                      <ToolCall
                        name="Get quote"
                        icon={<LineChartIcon />}
                        description="NVDA, last 12 sessions"
                        status={t < QUOTE[1] ? "running" : "done"}
                        duration={t < QUOTE[1] ? undefined : 1.4}
                      />
                    </motion.div>
                  )}
                  {t >= CARD && (
                    <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={snappy}>
                      <StockCard data={NVDA} />
                    </motion.div>
                  )}
                  {t >= WRITE[0] && <StreamingText text={wordsAt(ANSWER, span(t, ...WRITE))} streaming={t < WRITE[1]} />}
                </div>
              </Message>
            </motion.div>
          )}
        </div>

        {/* The composer only plays back the typed question; it is inert so it never takes focus or input. */}
        <div inert className="mx-auto w-full max-w-[720px] shrink-0 p-3 md:pb-5">
          <Composer value={typed} status={busy ? "streaming" : "idle"} placeholder="Ask about any ticker" />
        </div>
      </div>
    </motion.div>
  )
}
