"use client"

import * as React from "react"
import { ArrowUpIcon, FileTextIcon, GlobeIcon, ImageIcon, LanguagesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"

const commands = [
  { id: "summarize", icon: FileTextIcon, hint: "Condense the thread" },
  { id: "translate", icon: LanguagesIcon, hint: "Into any language" },
  { id: "image", icon: ImageIcon, hint: "Generate a picture" },
  { id: "search", icon: GlobeIcon, hint: "Look it up online" },
]

export default function CommandSlashPalette() {
  const [text, setText] = React.useState("/")
  const open = text.startsWith("/") && !text.includes(" ")
  const matches = commands.filter((c) => c.id.startsWith(text.slice(1)))

  return (
    <Command shouldFilter={false} className="w-full max-w-md gap-2 overflow-visible bg-transparent p-0">
      {open && (
        <div className="rounded-lg bg-popover p-1.5 shadow-float">
          <CommandList>
            <CommandEmpty>No command starts with “{text}”.</CommandEmpty>
            <CommandGroup heading="Commands">
              {matches.map(({ id, icon: Icon, hint }) => (
                <CommandItem key={id} value={id} onSelect={() => setText(`/${id} `)}>
                  <Icon />
                  <span>/{id}</span>
                  <span className="ml-auto truncate text-caption text-muted-foreground">{hint}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </div>
      )}
      <div className="flex items-center gap-2 rounded-xl bg-card p-2 pl-4 shadow-ring">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message"
          className="min-w-0 flex-1 bg-transparent text-title outline-none placeholder:text-muted-foreground"
          placeholder="Type / for commands"
        />
        <Button size="icon" aria-label="Send">
          <ArrowUpIcon />
        </Button>
      </div>
    </Command>
  )
}
