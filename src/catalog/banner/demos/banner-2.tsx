"use client"

import { CircleCheckIcon, EyeIcon, LockIcon, TriangleAlertIcon } from "lucide-react"
import { Banner } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

export default function BannerTones() {
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-3 *:overflow-hidden *:rounded-md">
      <Banner label="Read only" icon={<EyeIcon />} title="You are viewing a shared copy." action={<Button size="xs" variant="secondary">Make it yours</Button>}>Changes are not saved.</Banner>
      <Banner label="Spend" variant="warn" icon={<LockIcon />} title="The team has used 92% of its budget." action={<Button size="xs" variant="secondary">Raise it</Button>}>Agents pause at 100%.</Banner>
      <Banner label="Outage" variant="destructive" icon={<TriangleAlertIcon />} title="Replies are slow in Europe." action={<Button size="xs" variant="secondary">Follow it</Button>}>We found the cause at 14:20.</Banner>
      <Banner label="Resolved" variant="ok" icon={<CircleCheckIcon />} title="Back to normal." onDismiss={() => {}}>No messages were lost.</Banner>
    </div>
  )
}
