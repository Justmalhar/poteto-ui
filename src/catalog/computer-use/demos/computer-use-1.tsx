"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { ComputerUse, type ComputerUseStatus } from "@/components/ai/computer-use"
import { Button } from "@/components/ui/button"
import { HALDEN_FRAMES, HALDEN_HELD, HALDEN_PRIVATE, HALDEN_SCREEN, HeldPage, SignInPage } from "@/catalog/computer-use/halden-rail"

const SIGN_IN = HALDEN_FRAMES.length

export default function ComputerUseBooking() {
  // Starts partway in, so the first view already shows the agent at work.
  const [count, setCount] = React.useState(6)
  const [status, setStatus] = React.useState<ComputerUseStatus>("acting")
  const [signedIn, setSignedIn] = React.useState(false)
  const [helped, setHelped] = React.useState(false)
  const [note, setNote] = React.useState("")

  // A scripted run. Your agent loop sends these frames instead.
  React.useEffect(() => {
    if (status === "acting" && !helped) {
      const id = setTimeout(() => {
        if (count + 1 === SIGN_IN) setStatus("needs-you")
        setCount(count + 1)
      }, 2600)
      return () => clearTimeout(id)
    }
    if (status !== "handing-back") return
    const id = setTimeout(() => {
      if (signedIn) {
        setHelped(true)
        setStatus("done")
      } else setStatus(count >= SIGN_IN ? "needs-you" : "acting")
    }, 1600)
    return () => clearTimeout(id)
  }, [status, count, signedIn, helped])

  const restart = () => {
    setCount(1)
    setStatus("acting")
    setSignedIn(false)
    setHelped(false)
    setNote("")
  }

  const frames = [...HALDEN_FRAMES.slice(0, Math.min(count, SIGN_IN)), ...(helped || (signedIn && status === "handing-back") ? [HALDEN_PRIVATE] : []), ...(helped ? [HALDEN_HELD] : [])]

  return (
    <div className="flex w-full max-w-[720px] flex-col items-center gap-3">
      <ComputerUse
        title="Book a morning train to Lisbon"
        agent="Nova"
        status={status}
        frames={frames}
        screen={HALDEN_SCREEN}
        live={count >= SIGN_IN ? signedIn ? <HeldPage /> : <SignInPage onSignIn={() => setSignedIn(true)} /> : undefined}
        reason={
          status === "done" ? (note ? `Seat 7A is held until 18:00. Your note: ${note}` : "Seat 7A is held until 18:00. Paying is up to you.")
            : status === "expired" ? "You stopped the run. No seat was booked."
              : "Halden Rail asks for your password. Type it yourself, Nova will not see it."
        }
        onTakeOver={() => setStatus("you")}
        onHandBack={(next) => {
          setNote(next)
          setStatus("handing-back")
        }}
        onStop={() => setStatus("expired")}
        onRestart={restart}
      />
      <Button variant="ghost" size="sm" onClick={restart}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Play from the start
      </Button>
    </div>
  )
}
