"use client"

import { TeamMembers } from "@/components/templates/team-members"

export default function TeamMembersPhone() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <TeamMembers />
      </div>
    </div>
  )
}
