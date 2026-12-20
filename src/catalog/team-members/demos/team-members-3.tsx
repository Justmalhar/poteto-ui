"use client"

import { TeamMembers } from "@/components/templates/team-members"

export default function TeamMembersFull() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <TeamMembers seats={9} />
    </div>
  )
}
