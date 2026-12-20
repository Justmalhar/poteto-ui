import { SquarePenIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export default function TooltipShortcut() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" size="icon" aria-label="New chat" />}>
        <SquarePenIcon />
      </TooltipTrigger>
      <TooltipContent>
        New chat
        <Kbd>⌘N</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
