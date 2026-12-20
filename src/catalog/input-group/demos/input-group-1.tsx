import { SearchIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

export default function InputGroupSearch() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <InputGroup>
        <InputGroupInput placeholder="Search chats" aria-label="Search chats" />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <kbd className="inline-flex h-5 items-center bg-wash px-1.5 font-mono text-meta text-muted-foreground">Cmd K</kbd>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
