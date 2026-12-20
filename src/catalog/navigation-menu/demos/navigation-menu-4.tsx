"use client"

import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

const guides = [
  { title: "Streaming replies", body: "Render tokens as they arrive." },
  { title: "Tool calls", body: "Show and approve what the agent runs." },
  { title: "Attachments", body: "Accept files in the composer." },
]

export default function NavigationMenuSiteHeader() {
  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-2 rounded-full bg-card py-1.5 pr-1.5 pl-5 shadow-ring">
      <span className="text-label font-medium">Poteto</span>
      <NavigationMenu>
        <NavigationMenuList className="gap-0.5">
          <NavigationMenuItem>
            <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="flex w-[min(18rem,calc(100vw-3rem))] flex-col gap-1">
                {guides.map((guide) => (
                  <li key={guide.title}>
                    <NavigationMenuLink href={`#${guide.title.toLowerCase().replace(" ", "-")}`} className="flex-col items-start gap-0.5">
                      <span className="font-medium">{guide.title}</span>
                      <span className="text-caption text-muted-foreground">{guide.body}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem className="max-sm:hidden">
            <NavigationMenuLink href="#components" className={navigationMenuTriggerStyle()}>Components</NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem className="max-sm:hidden">
            <NavigationMenuLink href="#pricing" className={navigationMenuTriggerStyle()}>Pricing</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <Button size="sm">Try it</Button>
    </div>
  )
}
