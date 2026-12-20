import { CopyIcon, QuoteIcon, RefreshCwIcon } from "lucide-react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export default function ContextMenuShortcuts() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="w-full max-w-sm rounded-lg bg-card p-4 text-prose shadow-ring">
        Vector databases store embeddings so you can search by meaning instead of exact words. Right click this reply.
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem>
          <QuoteIcon />
          Quote in reply
          <ContextMenuShortcut>{"⌘'"}</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <RefreshCwIcon />
          Regenerate
          <ContextMenuShortcut>⌘R</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <CopyIcon />
            Copy as
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-40">
            <ContextMenuItem>Markdown</ContextMenuItem>
            <ContextMenuItem>Plain text</ContextMenuItem>
            <ContextMenuItem>HTML</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  )
}
