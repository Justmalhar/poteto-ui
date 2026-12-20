import { BookOpenIcon, ImageIcon, LanguagesIcon, MessageSquarePlusIcon, PaletteIcon, UserIcon } from "lucide-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

export default function CommandDefault() {
  return (
    <Command className="w-full max-w-sm shadow-float">
      <CommandInput placeholder="Search chats and actions" />
      <CommandList>
        <CommandEmpty>Nothing matches that search.</CommandEmpty>
        <CommandGroup heading="Start">
          <CommandItem>
            <MessageSquarePlusIcon />
            New chat
          </CommandItem>
          <CommandItem>
            <ImageIcon />
            Create an image
          </CommandItem>
          <CommandItem>
            <LanguagesIcon />
            Translate a document
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <UserIcon />
            Personalization
          </CommandItem>
          <CommandItem>
            <PaletteIcon />
            Appearance
          </CommandItem>
          <CommandItem>
            <BookOpenIcon />
            Saved memories
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
