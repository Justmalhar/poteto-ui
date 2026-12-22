import { MessageSquareTextIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyDefault() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia aria-hidden className="relative h-16 w-24">
          <div className="absolute top-1 left-2 flex h-10 w-14 -rotate-12 flex-col justify-center gap-1.5 rounded-md bg-wash px-3 shadow-ring">
            <span className="h-1 rounded-full bg-rule" />
            <span className="h-1 w-4 rounded-full bg-rule" />
          </div>
          <div className="absolute right-2 bottom-1 flex h-10 w-14 rotate-12 items-center justify-center rounded-md bg-card shadow-ring">
            <MessageSquareTextIcon className="size-5" />
          </div>
        </EmptyMedia>
        <EmptyTitle>No conversations yet</EmptyTitle>
        <EmptyDescription>Start a chat and it will show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>
          <PlusIcon data-icon="inline-start" />
          New chat
        </Button>
      </EmptyContent>
    </Empty>
  )
}
