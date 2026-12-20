"use client"

import { useState } from "react"
import { Demo } from "@/components/docs/demo"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LiveMount } from "./live-mount"
import { FILL_DEMO, ScreenFrame } from "./screen-frame"

export type TemplateScreen = { name: string; title: string; demo: string }

// Four finished templates in one window, live and interactive. Only the chosen one is mounted.
export function TemplateStage({ screens }: { screens: TemplateScreen[] }) {
  const [active, setActive] = useState(screens[0].name)
  const screen = screens.find((entry) => entry.name === active) ?? screens[0]

  return (
    <div className="flex flex-col items-center gap-6">
      <Tabs value={active} onValueChange={(value) => setActive(String(value))} className="max-w-full">
        <TabsList aria-label="Template" className="no-scrollbar max-w-full justify-start overflow-x-auto">
          {screens.map((entry) => (
            <TabsTrigger key={entry.name} value={entry.name} className="flex-none">
              {entry.title}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <ScreenFrame title={screen.title} className="h-[640px] w-full md:h-[720px]">
        <LiveMount margin="300px 0px" key={screen.name} className="size-full">
          <div className={FILL_DEMO}>
            <Demo id={`${screen.name}/${screen.demo}`} />
          </div>
        </LiveMount>
      </ScreenFrame>
    </div>
  )
}
