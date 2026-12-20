import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"

export default function AvatarSharedThread() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-lg bg-card px-4 py-3 shadow-ring">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-label font-medium">Q3 launch plan</span>
        <span className="text-caption text-muted-foreground">Ana is viewing</span>
      </div>
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarFallback>AK</AvatarFallback>
          <AvatarBadge className="bg-ok" aria-label="Online" />
        </Avatar>
        <Avatar size="sm"><AvatarFallback>JL</AvatarFallback></Avatar>
        <Avatar size="sm"><AvatarFallback>SN</AvatarFallback></Avatar>
      </AvatarGroup>
    </div>
  )
}
