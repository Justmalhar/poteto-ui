"use client"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { CopyIcon, PencilIcon, RefreshCwIcon, Share2Icon } from "lucide-react"

const actions = [
  { label: "Copy reply", icon: CopyIcon },
  { label: "Regenerate", icon: RefreshCwIcon },
  { label: "Edit prompt", icon: PencilIcon },
  { label: "Share", icon: Share2Icon },
]

export default function DrawerDefault() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Message actions</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Reply actions</DrawerTitle>
          <DrawerDescription>Swipe down or tap outside to dismiss.</DrawerDescription>
        </DrawerHeader>
        <div className="mx-auto flex w-full max-w-sm flex-col gap-1 p-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {actions.map(({ label, icon: Icon }) => (
            <DrawerClose
              key={label}
              render={<Button variant="ghost" size="lg" className="justify-start rounded-md px-3" />}
            >
              <Icon data-icon="inline-start" className="text-ink-3" />
              {label}
            </DrawerClose>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
