"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

export default function NavigationMenuDisabled() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Models</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="flex w-60 flex-col gap-1">
              {["Poteto Large", "Poteto Fast", "Poteto Vision"].map((model) => (
                <li key={model}>
                  <NavigationMenuLink href={`#${model.split(" ")[1].toLowerCase()}`}>{model}</NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger disabled>Enterprise</NavigationMenuTrigger>
          <NavigationMenuContent>
            <p className="w-56 p-2 text-ui">Contact sales.</p>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
