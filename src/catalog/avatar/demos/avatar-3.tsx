import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"

export default function AvatarPresence() {
  return (
    <div className="flex items-center gap-4">
      <Avatar size="lg">
        <AvatarFallback>AK</AvatarFallback>
        <AvatarBadge className="bg-ok" aria-label="Online" />
      </Avatar>
      <Avatar>
        <AvatarFallback>JL</AvatarFallback>
        <AvatarBadge className="bg-warn" aria-label="Away" />
      </Avatar>
      <Avatar size="sm">
        <AvatarFallback>SN</AvatarFallback>
        <AvatarBadge className="bg-ok" aria-label="Online" />
      </Avatar>
    </div>
  )
}
