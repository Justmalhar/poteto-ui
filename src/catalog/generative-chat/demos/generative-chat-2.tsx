"use client"

import { CalendarIcon, PackageIcon } from "lucide-react"
import { GenerativeChat } from "@/components/templates/generative-chat"

export default function GenerativeChatPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <GenerativeChat
          greeting="What do you need?"
          suggestions={[
            { label: "Track order #48213", icon: <PackageIcon aria-hidden /> },
            { label: "Next design review", icon: <CalendarIcon aria-hidden /> },
          ]}
        />
      </div>
    </div>
  )
}
