import { ChevronDownIcon, PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"

export default function ButtonGroupSplit() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ButtonGroup>
        <Button>
          <PlayIcon data-icon="inline-start" />
          Run tool
        </Button>
        <ButtonGroupSeparator className="bg-ink-76" />
        <Button size="icon" aria-label="More run options">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="secondary" disabled>
          <PlayIcon data-icon="inline-start" />
          Run tool
        </Button>
        <ButtonGroupSeparator />
        <Button variant="secondary" size="icon" disabled aria-label="More run options">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
    </div>
  )
}
