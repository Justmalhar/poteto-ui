"use client"

import * as React from "react"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

const links = ["Chats", "Projects", "Agents", "Library"]

export default function NavigationMenuLinks() {
  const [active, setActive] = React.useState("Chats")

  return (
    <NavigationMenu>
      <NavigationMenuList className="gap-1">
        {links.map((link) => (
          <NavigationMenuItem key={link}>
            <NavigationMenuLink
              href={`#${link.toLowerCase()}`}
              active={link === active}
              onClick={(event) => {
                event.preventDefault()
                setActive(link)
              }}
              className={navigationMenuTriggerStyle({ className: "data-active:bg-wash-on data-active:text-foreground" })}
            >
              {link}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
