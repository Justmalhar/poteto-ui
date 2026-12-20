import { SearchIcon, SquareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function KbdInButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="ghost">
        <SearchIcon data-icon="inline-start" />
        Search
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Button variant="outline">
        <SquareIcon data-icon="inline-start" />
        Stop
        <Kbd>Esc</Kbd>
      </Button>
    </div>
  )
}
