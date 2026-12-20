"use client"

import * as React from "react"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const chats = [
  "Quarterly pricing analysis", "Rewrite onboarding email", "Debug flaky checkout test", "Trip plan for Kyoto",
  "Compare vector databases", "Summarise board deck", "SQL for churn cohort", "Name ideas for the app",
  "Explain transformers simply", "Draft PR description", "Weekly meal plan", "Interview questions",
]
const perPage = 4
const pages = Math.ceil(chats.length / perPage)

export default function PaginationChatHistory() {
  const [page, setPage] = React.useState(1)
  const go = (next: number) => (event: React.MouseEvent) => {
    event.preventDefault()
    setPage(Math.min(pages, Math.max(1, next)))
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-lg bg-card p-2 shadow-ring">
      <ul className="flex flex-col gap-px">
        {chats.slice((page - 1) * perPage, page * perPage).map((chat) => (
          <li key={chat} className="flex h-9 items-center truncate rounded-sm px-2.5 text-ui hover:bg-wash">{chat}</li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-2 pl-2.5">
        <span className="text-caption text-muted-foreground tabular-nums">
          {(page - 1) * perPage + 1} to {Math.min(page * perPage, chats.length)} of {chats.length}
        </span>
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text="Newer"
                aria-disabled={page === 1}
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                onClick={go(page - 1)}
              />
            </PaginationItem>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <PaginationItem key={n}>
                <PaginationLink href="#" size="icon-sm" isActive={n === page} onClick={go(n)}>
                  {n}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                text="Older"
                aria-disabled={page === pages}
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                onClick={go(page + 1)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
