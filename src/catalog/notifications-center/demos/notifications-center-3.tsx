"use client"

import { NotificationsCenter } from "@/components/templates/notifications-center"

export default function NotificationsCenterEmpty() {
  return (
    <div className="h-[520px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <NotificationsCenter notifications={[]} />
    </div>
  )
}
