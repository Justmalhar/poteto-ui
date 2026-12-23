"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react"
import { MeadowLife, SeaLife } from "../coast/coast-life"
import { useCoast } from "../coast/use-coast"
import { conversation, SCRIPT, type Models } from "./conversation"
import { cssVars } from "./css-vars"
import { ExplodedWindow } from "./exploded-window"
import { useScript } from "./use-script"

type HeroStageProps = {
  // The headline in the sky, and the line that explains the exploded window.
  children: ReactNode
  aside: ReactNode
  models: Models
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

// One continuous shot, driven by scroll: the headline leaves, a chat window rises from behind the
// meadow, and then it comes apart into the components it is made of.
export function HeroStage({ children, aside, models }: HeroStageProps) {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] })
  const progress = useTransform(scrollYProgress, (value) => (value > 0 && still() ? 0 : value))
  useCoast({ root: stage, back, front }, { scroll: useCallback(() => progress.get(), [progress]) })

  const [playing, setPlaying] = useState(false)
  const { step, finish } = useScript(SCRIPT, playing)
  useEffect(() => {
    if (still()) finish()
  }, [finish])
  useMotionValueEvent(progress, "change", (value) => {
    stage.current?.toggleAttribute("data-apart", value > 0.64)
    if (value > 0.02) setPlaying(true)
    if (value > 0.42) finish()
  })

  const titleY = useTransform(progress, [0, 0.2], ["0svh", "-22svh"])
  const titleOpacity = useTransform(progress, [0.04, 0.17], [1, 0])
  const titleEvents = useTransform(progress, (value) => (value > 0.12 ? "none" : "auto"))
  const rise = useTransform(progress, [0, 0.3], [1, 0])
  const sink = useTransform(progress, [0, 0.34], [0, 1])
  const apart = useTransform(progress, [0.46, 0.76], [0, 1])
  const asideOpacity = useTransform(progress, [0.56, 0.68], [0, 1])
  const asideY = useTransform(progress, [0.56, 0.7], [28, 0])

  return (
    <div ref={track} data-hero className="coast-track">
      <motion.div ref={stage} style={cssVars({ "--rise": rise, "--sink": sink, "--apart": apart })} className="coast">
        <div aria-hidden className="coast-scene">
          <div className="coast-gulls">
            {[0, 1, 2].map((i) => (
              <svg key={i} width="22" height="10" viewBox="0 0 22 10" fill="none">
                <path d="M1 2h5v2h3v2h4V4h3V2h5" stroke="currentColor" strokeWidth="2" />
              </svg>
            ))}
          </div>
          <div className="coast-art">
            <canvas ref={back} className="coast-canvas" />
            <SeaLife />
          </div>
          <div className="coast-meteor" />
        </div>
        <motion.div style={{ y: titleY, opacity: titleOpacity, pointerEvents: titleEvents }} className="coast-title">
          {children}
        </motion.div>
        <div className="coast-window">
          <ExplodedWindow parts={conversation(step, models)} />
        </div>
        <div aria-hidden className="coast-scene coast-scene-front">
          <div className="coast-art">
            <canvas ref={front} className="coast-canvas" />
            <MeadowLife />
          </div>
        </div>
        <motion.div style={{ opacity: asideOpacity, y: asideY }} className="coast-aside">
          {aside}
        </motion.div>
      </motion.div>
    </div>
  )
}
