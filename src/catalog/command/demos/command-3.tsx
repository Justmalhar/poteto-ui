"use client"

import * as React from "react"
import { BrainIcon, GlobeIcon, LockIcon, TerminalIcon } from "lucide-react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

export default function CommandStates() {
  const [search, setSearch] = React.useState("")
  const [enabled, setEnabled] = React.useState<string[]>(["web"])
  const toggle = (id: string) =>
    setEnabled((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  return (
    <Command className="w-full max-w-sm shadow-float">
      <CommandInput value={search} onValueChange={setSearch} placeholder="Try typing quantum" />
      <CommandList>
        <CommandEmpty>No tool called “{search}”.</CommandEmpty>
        <CommandGroup heading="Tools">
          <CommandItem data-checked={enabled.includes("web")} onSelect={() => toggle("web")}>
            <GlobeIcon />
            Web search
          </CommandItem>
          <CommandItem data-checked={enabled.includes("memory")} onSelect={() => toggle("memory")}>
            <BrainIcon />
            Memory
          </CommandItem>
          <CommandItem disabled>
            <TerminalIcon />
            Terminal access
            <LockIcon className="ml-auto" />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
