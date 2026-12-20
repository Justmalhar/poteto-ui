import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function AvatarSizes() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="xs"><AvatarFallback>MU</AvatarFallback></Avatar>
      <Avatar size="sm"><AvatarFallback>MU</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>MU</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>MU</AvatarFallback></Avatar>
    </div>
  )
}
