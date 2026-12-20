"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Settings2Icon } from "lucide-react"

const settings = [
  { id: "memory", label: "Memory", hint: "Remember details across chats.", on: true },
  { id: "search", label: "Web search", hint: "Look things up when a reply needs it.", on: true },
  { id: "code", label: "Code interpreter", hint: "Run Python to analyse files.", on: false },
  { id: "sound", label: "Sounds", hint: "Play a tick when a reply lands.", on: false },
]

export default function SheetSettings() {
  const [values, setValues] = React.useState(() => Object.fromEntries(settings.map((s) => [s.id, s.on])))

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Chat settings" />}>
        <Settings2Icon />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Chat settings</SheetTitle>
          <SheetDescription>Tools and behaviour for this conversation.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-1 px-3 pb-6">
          {settings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between gap-4 rounded-md px-3 py-2.5 hover:bg-wash-faint">
              <div className="flex min-w-0 flex-col gap-0.5">
                <Label htmlFor={`sheet-${setting.id}`}>{setting.label}</Label>
                <span className="text-caption text-muted-foreground">{setting.hint}</span>
              </div>
              <Switch
                id={`sheet-${setting.id}`}
                checked={values[setting.id]}
                onCheckedChange={(checked) => setValues((v) => ({ ...v, [setting.id]: checked }))}
              />
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
