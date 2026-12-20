"use client"

import * as React from "react"
import { CodeIcon, GlobeIcon, ImageIcon } from "lucide-react"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

export default function MenubarWorkspace() {
  const [model, setModel] = React.useState("sonnet")
  const [web, setWeb] = React.useState(true)
  const [code, setCode] = React.useState(true)

  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-2 shadow-ring">
      <Menubar className="self-start shadow-none">
        <MenubarMenu>
          <MenubarTrigger>Chat</MenubarTrigger>
          <MenubarContent className="w-52">
            <MenubarItem>
              New chat
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>Duplicate</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Model</MenubarTrigger>
          <MenubarContent className="w-52">
            <MenubarRadioGroup value={model} onValueChange={setModel}>
              <MenubarRadioItem value="opus">Opus 5.5</MenubarRadioItem>
              <MenubarRadioItem value="sonnet">Sonnet 5.5</MenubarRadioItem>
              <MenubarRadioItem value="haiku">Haiku 5.5</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Tools</MenubarTrigger>
          <MenubarContent className="w-56">
            <MenubarGroup>
              <MenubarLabel>Allowed in this chat</MenubarLabel>
              <MenubarCheckboxItem checked={web} onCheckedChange={setWeb}>
                <GlobeIcon />
                Web search
              </MenubarCheckboxItem>
              <MenubarCheckboxItem checked={code} onCheckedChange={setCode}>
                <CodeIcon />
                Code execution
              </MenubarCheckboxItem>
              <MenubarCheckboxItem disabled checked={false}>
                <ImageIcon />
                Image generation
              </MenubarCheckboxItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p className="px-2 pb-2 text-prose text-muted-foreground">Draft a launch plan for the mobile app.</p>
    </div>
  )
}
