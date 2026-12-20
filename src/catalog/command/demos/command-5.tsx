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

  const root = React.useRef<HTMLDivElement>(null)
  const hovered = React.useRef(false)

  // Cmd+K is scoped to this demo (pointer or focus inside, or the dialog open) so the docs search keeps its own.
  // In your app, listen on window without the scope check.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return
      if (!open && !hovered.current && !root.current?.contains(document.activeElement)) return
      e.preventDefault()
      e.stopPropagation()
      setOpen((o) => !o)
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [open])

  return (
    <div
      ref={root}
      className="inline-flex"
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
    >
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
    </div>
  )
}
