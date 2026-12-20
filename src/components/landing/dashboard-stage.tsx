"use client"

import { useState, useSyncExternalStore } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LiveMount } from "./live-mount"
import { ScaledScreen } from "./scaled-screen"
import { ScreenFrame } from "./screen-frame"

export type DashboardScreen = { name: string; title: string; demo: string }

const WIDE = "(min-width: 768px)"
const subscribe = (notify: () => void) => {
  const query = window.matchMedia(WIDE)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

// A dashboard page laid out at desktop size and scaled into a window, so the whole page reads at once.
// Narrow screens lay the page out at 640px, its own compact layout, instead of shrinking the desktop one to a stamp.
export function DashboardStage({ screens }: { screens: DashboardScreen[] }) {
  const [active, setActive] = useState(screens[0].name)
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => true)
  const screen = screens.find((entry) => entry.name === active) ?? screens[0]

  return (
    <div className="flex flex-col items-center gap-6">
      <Tabs value={active} onValueChange={(value) => setActive(String(value))}>
        <TabsList aria-label="Dashboard page">
          {screens.map((entry) => (
            <TabsTrigger key={entry.name} value={entry.name}>
              {entry.title}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <ScreenFrame title={screen.title} className="w-full">
        {/* The mount holds the page's aspect ratio before it loads, so nothing below it moves when it does. */}
        <LiveMount margin="300px 0px" key={screen.name} className="aspect-[640/960] md:aspect-[1280/800]">
          <ScaledScreen id={`${screen.name}/${screen.demo}`} width={wide ? 1280 : 640} height={wide ? 800 : 960} />
        </LiveMount>
      </ScreenFrame>
    </div>
  )
}
