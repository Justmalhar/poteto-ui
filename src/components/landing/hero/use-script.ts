"use client"

import { useCallback, useEffect, useState } from "react"

// Steps through a fixed list of delays once `playing` is true. `finish` jumps to the last step.
export function useScript(delays: readonly number[], playing: boolean) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!playing || step >= delays.length) return
    const timer = setTimeout(() => setStep(step + 1), delays[step])
    return () => clearTimeout(timer)
  }, [delays, playing, step])
  const finish = useCallback(() => setStep(delays.length), [delays.length])
  return { step, finish }
}
