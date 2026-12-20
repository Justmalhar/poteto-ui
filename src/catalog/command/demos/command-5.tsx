"use client"

import * as React from "react"
import { MessageSquareIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"

const chats = ["Trip plan for Lisbon", "Fix the flaky login test", "Quarterly report outline", "Sourdough starter help"]

export default function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <SearchIcon />
        Search chats
        <Kbd>⌘K</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search chats" description="Find a past conversation">
        <Command>
          <CommandInput placeholder="Search chats" />
          <CommandList>
            <CommandEmpty>No chat matches.</CommandEmpty>
            <CommandGroup heading="Recent">
              {chats.map((chat) => (
                <CommandItem key={chat} onSelect={() => setOpen(false)}>
                  <MessageSquareIcon />
                  {chat}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
