"use client"

import { NotificationsCenter } from "@/components/templates/notifications-center"

export default function NotificationsCenterSettings() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <NotificationsCenter defaultTab="settings" />
      </div>
    </div>
  )
}
