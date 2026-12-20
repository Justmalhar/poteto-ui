"use client"

import { NotificationsCenter } from "@/components/templates/notifications-center"

export default function NotificationsCenterDefault() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <NotificationsCenter />
    </div>
  )
}
