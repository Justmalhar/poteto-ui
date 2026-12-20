"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { BotIcon, CodeIcon, MessageSquareIcon, MicIcon } from "lucide-react"

const products = [
  { title: "Chat", body: "Talk to the assistant on web and mobile.", icon: MessageSquareIcon },
  { title: "Agents", body: "Hand off multi step tasks.", icon: BotIcon },
  { title: "Voice", body: "Speak and hear replies in real time.", icon: MicIcon },
  { title: "API", body: "Build with the same models.", icon: CodeIcon },
]

export default function NavigationMenuDefault() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[min(28rem,calc(100vw-2rem))] gap-1 sm:grid-cols-2">
              {products.map(({ title, body, icon: Icon }) => (
                <li key={title}>
                  <NavigationMenuLink href={`#${title.toLowerCase()}`} className="items-start">
                    <Icon className="mt-0.5" />
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium">{title}</span>
                      <span className="text-caption text-muted-foreground">{body}</span>
                    </span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="flex w-56 flex-col gap-1">
              {["Docs", "Prompt library", "Changelog", "Status"].map((item) => (
                <li key={item}>
                  <NavigationMenuLink href={`#${item.toLowerCase().replace(" ", "-")}`}>{item}</NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
