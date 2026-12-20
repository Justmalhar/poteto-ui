import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function AvatarSizes() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="xs"><AvatarFallback>AK</AvatarFallback></Avatar>
      <Avatar size="sm"><AvatarFallback>AK</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>AK</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>AK</AvatarFallback></Avatar>
    </div>
  )
}
