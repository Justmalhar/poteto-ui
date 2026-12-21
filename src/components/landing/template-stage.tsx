"use client"

import Link from "next/link"
import { CodeXmlIcon } from "lucide-react"
import { useState } from "react"
import { Demo } from "@/components/docs/demo"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FILL_DEMO, ScreenFrame } from "./screen-frame"

export type TemplateScreen = { name: string; title: string; demo: string }

// Four finished templates in one window, live and interactive. Only the chosen one is mounted.
export function TemplateStage({ screens }: { screens: TemplateScreen[] }) {
  const [active, setActive] = useState(screens[0].name)
  const screen = screens.find((entry) => entry.name === active) ?? screens[0]

  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex w-full items-center justify-between gap-2">
        <Tabs value={active} onValueChange={(value) => setActive(String(value))} className="min-w-0 max-w-full">
          <TabsList aria-label="Template" className="no-scrollbar max-w-full justify-start overflow-x-auto">
            {screens.map((entry) => (
              <TabsTrigger key={entry.name} value={entry.name} className="flex-none max-sm:px-2 max-sm:text-caption">
                <span className="hidden sm:inline">{entry.title}</span>
                <span className="sm:hidden">{entry.title.split(" ")[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Link
          href={`/components/${screen.name}`}
          aria-label={`View source for ${screen.title}`}
          className="focus-ring flex h-9 shrink-0 items-center gap-2 rounded-full px-2.5 text-ui font-medium hover:bg-wash"
        >
          <CodeXmlIcon aria-hidden className="size-4" />
          <span className="hidden sm:inline">View source</span>
        </Link>
      </div>
      <ScreenFrame title={screen.title} className="h-[600px] w-full md:h-[640px]">
        <div key={screen.name} className="size-full animate-in fade-in duration-[220ms] motion-reduce:animate-none">
          <div className={FILL_DEMO}>
            <Demo id={`${screen.name}/${screen.demo}`} />
          </div>
        </div>
      </ScreenFrame>
    </div>
  )
}
