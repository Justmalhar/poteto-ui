import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"

const people = ["AK", "JL", "SN", "PR"]

export default function AvatarGroupDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      {(["sm", "default"] as const).map((size) => (
        <AvatarGroup key={size}>
          {people.map((initials) => (
            <Avatar key={initials} size={size}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+5</AvatarGroupCount>
        </AvatarGroup>
      ))}
    </div>
  )
}
