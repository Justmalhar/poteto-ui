"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { KeyboardIcon } from "lucide-react"

const shortcuts = [
  { label: "New chat", keys: ["Cmd", "Shift", "O"] },
  { label: "Focus composer", keys: ["Shift", "Esc"] },
  { label: "Stop generating", keys: ["Esc"] },
  { label: "Copy last reply", keys: ["Cmd", "Shift", "C"] },
  { label: "Toggle sidebar", keys: ["Cmd", "B"] },
]

export default function DialogShortcuts() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label="Keyboard shortcuts" />}>
        <KeyboardIcon />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Move through a conversation without the mouse.</DialogDescription>
        </DialogHeader>
        <dl className="flex flex-col gap-1">
          {shortcuts.map((shortcut) => (
            <div key={shortcut.label} className="flex h-9 items-center justify-between gap-4">
              <dt className="text-ui">{shortcut.label}</dt>
              <dd>
                <KbdGroup>
                  {shortcut.keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </KbdGroup>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  )
}
