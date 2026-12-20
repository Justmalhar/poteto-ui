"use client"

import { useEffect, useState } from "react"
import { CheckIcon } from "lucide-react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

export default function InputOtpVerifySignIn() {
  const [code, setCode] = useState("")
  const [phase, setPhase] = useState<"idle" | "checking" | "ok">("idle")

  useEffect(() => {
    if (phase !== "checking") return
    const timer = setTimeout(() => setPhase("ok"), 900)
    return () => clearTimeout(timer)
  }, [phase])

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-lg bg-card p-6 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-title text-foreground">Check your email</p>
        <p className="text-ui text-muted-foreground">Enter the 6 digit code we sent to ada@lovelace.dev</p>
      </div>
      <InputOTP
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={(value) => {
          setCode(value)
          setPhase("idle")
        }}
        onComplete={() => setPhase("checking")}
        disabled={phase !== "idle"}
        aria-label="Verification code"
      >
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {phase === "ok" ? (
        <Button variant="secondary" onClick={() => { setCode(""); setPhase("idle") }}>
          <CheckIcon className="text-ok" /> Signed in
        </Button>
      ) : (
        <Button loading={phase === "checking"} disabled={code.length < 6}>Verify</Button>
      )}
    </div>
  )
}
