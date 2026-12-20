"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DocsCodeBlock } from "./code-block"

export type InstallCommand = { manager: string; code: string; html: string }

export function InstallTabs({ commands }: { commands: InstallCommand[] }) {
  return (
    <Tabs defaultValue={commands[0].manager} className="flex flex-col gap-2">
      <TabsList variant="line">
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
