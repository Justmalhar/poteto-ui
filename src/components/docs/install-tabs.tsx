"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DocsCodeBlock } from "./code-block"
import { useInstallManager } from "@/components/sections/cta-section-command"
import { isPackageManager, type PackageManager } from "@/components/sections/install-command-data"

export type InstallCommand = { manager: PackageManager; code: string; html: string }

export function InstallTabs({ commands }: { commands: InstallCommand[] }) {
  const { manager, setManager } = useInstallManager()
  const active = commands.some((command) => command.manager === manager) ? manager : commands[0]?.manager

  if (!active) return null

  return (
    <Tabs value={active} onValueChange={(value) => {
      const next = String(value)
      if (isPackageManager(next)) setManager(next)
    }} className="flex flex-col gap-2">
      <TabsList variant="line" aria-label="Package manager">
        {commands.map((command) => (
          <TabsTrigger key={command.manager} value={command.manager}>{command.manager}</TabsTrigger>
        ))}
      </TabsList>
      {commands.map((command) => (
        <TabsContent key={command.manager} value={command.manager}>
          <DocsCodeBlock html={command.html} code={command.code} label="Terminal" />
        </TabsContent>
      ))}
    </Tabs>
  )
}
