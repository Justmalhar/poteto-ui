"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { SecretField, type SecretStatus } from "@/components/ui/secret-field"

export default function SecretFieldConnect() {
  const [key, setKey] = React.useState("mk-live-4Tz9bWq7Rn2Xc8Lp5Vd1")
  const [status, setStatus] = React.useState<SecretStatus>("valid")
  React.useEffect(() => {
    if (status !== "checking") return
    const timer = setTimeout(() => setStatus(key.startsWith("mk-") && key.length > 20 ? "valid" : "invalid"), 1200)
    return () => clearTimeout(timer)
  }, [status, key])

  return (
    <form
      className="flex w-full max-w-[420px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring"
      onSubmit={(event) => {
        event.preventDefault()
        setStatus("checking")
      }}
    >
      <div>
        <p className="text-title font-medium">Connect Marlow</p>
        <p className="text-ui text-muted-foreground">Your agents call Marlow models with this key.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="marlow-key">API key</Label>
        <SecretField
          id="marlow-key"
          value={key}
          placeholder="Starts with mk-"
          onChange={(event) => {
            setKey(event.target.value)
            setStatus("idle")
          }}
          status={status}
          message={
            status === "valid" ? "Works with 6 models" : status === "invalid" ? "Not accepted. Marlow keys start with mk-" : status === "idle" ? "Check the key before you save it" : undefined
          }
        />
      </div>
      <Button type="submit" className="self-end" disabled={!key || status === "checking"}>Check key</Button>
    </form>
  )
}
