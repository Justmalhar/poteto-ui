import { CopyIcon, PencilIcon, ReplyIcon, Trash2Icon } from "lucide-react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export default function ContextMenuMessage() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex w-full max-w-xs flex-col items-end gap-1.5">
        <div className="rounded-lg bg-wash px-4 py-2.5 text-prose">Can you shorten this intro to two sentences?</div>
        <span className="text-caption text-muted-foreground">Right click or long press the message</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuItem>
          <CopyIcon />
          Copy
        </ContextMenuItem>
        <ContextMenuItem>
          <ReplyIcon />
          Reply
        </ContextMenuItem>
        <ContextMenuItem>
          <PencilIcon />
          Edit message
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
