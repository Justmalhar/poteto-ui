"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ComposerLoader } from "@/components/ai/composer-loader"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export default function ComposerLoaderToggle() {
  const [active, setActive] = React.useState(false)
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-5">
      <ComposerLoader active={active} speed={3} arc={80} className="w-full">
        <Composer placeholder="Ask anything" defaultValue="Summarise yesterday's incident review" />
      </ComposerLoader>
      <div className="flex items-center gap-2.5 rounded-full bg-card py-1.5 pr-4 pl-2">
        <Switch id="loader-active" checked={active} onCheckedChange={setActive} />
        <Label htmlFor="loader-active" className="text-ui">
          Agent working
        </Label>
      </div>
    </div>
  )
}
