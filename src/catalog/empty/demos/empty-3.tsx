import { SearchXIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyNoResults() {
  return (
    <Empty className="bg-card shadow-ring">
      <EmptyHeader>
        <EmptyMedia variant="icon"><SearchXIcon /></EmptyMedia>
        <EmptyTitle>No chats match</EmptyTitle>
        <EmptyDescription>Nothing found for &ldquo;kubernetes ingress&rdquo;. Try fewer words.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="link" size="sm">Clear search</Button>
      </EmptyContent>
    </Empty>
  )
}
