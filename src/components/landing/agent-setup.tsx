"use client"

import { useState } from "react"
import { CopyCommand } from "@/components/sections/cta-section-command"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function AgentSetup({ clients }: { clients: { name: string; command: string }[] }) {
  const [active, setActive] = useState(clients[0].name)
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <CopyCommand command={clients.find((client) => client.name === active)!.command} className="max-w-none bg-wash-faint px-4 shadow-none" />
      <Tabs value={active} onValueChange={(value) => setActive(String(value))}>
        <TabsList aria-label="Coding agent">
          {clients.map((client) => <TabsTrigger key={client.name} value={client.name}>{client.name}</TabsTrigger>)}
        </TabsList>
      </Tabs>
    </div>
  )
}
