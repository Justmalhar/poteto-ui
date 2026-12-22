import { ArrowUpRightIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function CardSharedAnswer() {
  return (
    <Card size="sm" className="w-full max-w-sm">
      <CardHeader className="flex items-center gap-2">
        <Avatar size="xs"><AvatarFallback>JL</AvatarFallback></Avatar>
        <CardTitle className="truncate">How do I rotate API keys safely?</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-2 text-ui text-muted-foreground">
          Issue the new key first, deploy it alongside the old one, watch traffic move over, then revoke the old key after 24 hours.
        </p>
      </CardContent>
      <CardFooter>
        <Button variant="ghost" size="xs" className="-ml-2.5">
          Open chat
          <ArrowUpRightIcon data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  )
}
