"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ComposerLoader } from "@/components/ai/composer-loader"

export default function ComposerLoaderWorking() {
  const [working, setWorking] = React.useState(true)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const run = () => {
    setWorking(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setWorking(false), 6000)
  }

  React.useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div className="w-full max-w-[560px]">
      <ComposerLoader active={working}>
        <Composer
          placeholder={working ? "Poteto is reading the repo" : "Send a message to see it work"}
          status={working ? "streaming" : "idle"}
          onSubmit={run}
          onStop={() => {
            clearTimeout(timer.current)
            setWorking(false)
          }}
        />
      </ComposerLoader>
    </div>
  )
}
