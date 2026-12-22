"use client"

import * as React from "react"
import { ErrorPage, type ErrorPageProps } from "@/components/templates/error-pages"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const PAGES: Record<string, { label: string; page: ErrorPageProps }> = {
  deleted: {
    label: "Deleted chat",
    page: {
      kind: "deleted-chat",
      tried: "fennel.example/c/birthday-menu",
      title: "You deleted this chat",
      description: "That was on December 2. It can come back until January 1, with everything in it.",
      actions: [
        { id: "restore", label: "Bring it back", onAction: () => wait(900), done: "It is back in your chats" },
        { id: "new", label: "Start a new chat", href: "#" },
      ],
    },
  },
  role: {
    label: "No access",
    page: {
      kind: "no-access",
      tried: "fennel.example/settings/billing",
      title: "Billing is for owners",
      description: "You are a member of Cafe Linde. Ines Moreau owns it and can change your role.",
      actions: [
        { id: "ask", label: "Ask Ines", onAction: () => wait(700), done: "Ines has your request" },
        { id: "home", label: "Back to your chats", href: "#" },
      ],
    },
  },
  maintenance: {
    label: "Maintenance",
    page: {
      kind: "maintenance",
      title: "Back at 04:30",
      description: "We are moving chats to a faster database, from 04:00 to 04:30 UTC. Nothing you wrote is affected.",
      actions: [{ id: "mail", label: "Email me when it is open", onAction: () => wait(700), done: "We will write to noor@cafelinde.example" }],
      links: [{ label: "Status page", href: "#" }],
    },
  },
}

export default function ErrorPagesMore() {
  const [shown, setShown] = React.useState("deleted")
  return (
    <div className="flex h-[640px] w-full flex-col overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="flex shrink-0 justify-center px-4 pt-4">
        <ToggleGroup aria-label="Error page" value={[shown]} onValueChange={([next]) => next && setShown(next)}>
          {Object.entries(PAGES).map(([id, { label }]) => (
            <ToggleGroupItem key={id} value={id}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="min-h-0 flex-1">
        <ErrorPage key={shown} {...PAGES[shown].page} />
      </div>
    </div>
  )
}
