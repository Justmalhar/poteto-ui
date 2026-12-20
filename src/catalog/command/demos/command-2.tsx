import { CopyIcon, PanelLeftIcon, RefreshCwIcon, SearchIcon, SquarePenIcon } from "lucide-react"
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"

export default function CommandShortcuts() {
  return (
    <Command className="w-full max-w-sm shadow-float">
      <CommandInput placeholder="Type a command" />
      <CommandList>
        <CommandGroup heading="Shortcuts">
          <CommandItem>
            <SquarePenIcon />
            New chat
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <SearchIcon />
            Search chats
            <CommandShortcut>⌘K</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <CopyIcon />
            Copy last reply
            <CommandShortcut>⇧⌘C</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <RefreshCwIcon />
            Regenerate
            <CommandShortcut>⌘R</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <PanelLeftIcon />
            Toggle sidebar
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
