import { CopyIcon, PencilIcon, RefreshCwIcon, SquareIcon } from "lucide-react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export default function ContextMenuStreaming() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="w-full max-w-sm rounded-lg bg-card p-4 text-prose shadow-ring">
        <span className="mb-1 block text-caption text-muted-foreground">Writing</span>
        Here is a first pass at the onboarding email. It opens with the one thing new users
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <SquareIcon />
          Stop generating
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon />
          Copy so far
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled>
          <RefreshCwIcon />
          Regenerate
        </ContextMenuItem>
        <ContextMenuItem disabled>
          <PencilIcon />
          Edit reply
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
