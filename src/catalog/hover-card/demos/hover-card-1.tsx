import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

export default function HoverCardDefault() {
  return (
    <p className="max-w-sm text-prose">
      <HoverCard>
        <HoverCardTrigger href="#" className="font-medium underline decoration-rule underline-offset-4">
          @maya
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>MK</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-label font-medium">Maya Kowalski</span>
              <span className="text-ui text-muted-foreground">Design lead. Shared 14 chats with the workspace.</span>
              <span className="text-caption text-muted-foreground">Active 5 minutes ago</span>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      shared this chat with you and left two comments on the draft.
    </p>
  )
}
