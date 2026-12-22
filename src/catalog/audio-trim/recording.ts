"use client"

import * as React from "react"

/** Speech, roughly: syllables inside phrases, with quiet at both ends. Your decoder sends real ones. */
function speech(count: number, quietStart: number, quietEnd: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / count
    if (t < quietStart || t > 1 - quietEnd) return 0.02
    const syllable = Math.abs(Math.sin(i * 0.53) * Math.sin(i * 0.17 + 0.7))
    const phrase = Math.sin(i * 0.062 + 0.4) > -0.72 ? 1 : 0.08
    return Math.min(1, 0.09 + syllable * phrase * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.7))))
  })
}

/** A silent stand-in for an audio element, so the demos make no noise. */
function usePlayback(start: number) {
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState<number>()
  React.useEffect(() => {
    if (!playing) return
    let frame = 0
    let last: number | undefined
    const tick = (now: number) => {
      const step = last === undefined ? 0 : (now - last) / 1000
      last = now
      setTime((at) => (at ?? 0) + step)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const play = (on: boolean) => {
    if (on) setTime(start)
    setPlaying(on)
  }
  return { playing, time: playing ? time : undefined, play }
}

export { speech, usePlayback }
