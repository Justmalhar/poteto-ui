"use client"

import * as React from "react"
import { BookOpenIcon, SearchIcon, SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"
import { PAGES, type DocPage } from "@/components/templates/ask-ai-palette-data"

type AskAiPaletteHostProps = React.ComponentProps<"div"> & {
  current: string
  onNavigate: (id: string) => void
  onSearch: () => void
  searchRef: React.Ref<HTMLButtonElement>
  shortcut: string
}

/** The host: a quiet docs site with a left nav and a search button that opens the palette. */
function AskAiPaletteHost({ current, onNavigate, onSearch, searchRef, shortcut, className, children, ...props }: AskAiPaletteHostProps) {
  const sections = [...new Set(PAGES.map((page) => page.section))]
  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="flex h-14 shrink-0 items-center gap-3 px-4 shadow-[inset_0_-1px_0_var(--border)]">
        <span className="flex shrink-0 items-center gap-2 text-label font-medium text-foreground">
          <BookOpenIcon aria-hidden className="size-4 text-ink-3" />
          <span className="hidden @sm:inline">Northwind Docs</span>
        </span>
        <button
          ref={searchRef}
          type="button"
          onClick={onSearch}
          aria-keyshortcuts="Meta+K Control+K"
          className="focus-ring press ml-auto flex h-9 w-full max-w-[320px] min-w-0 items-center gap-2 rounded-full bg-wash pr-1.5 pl-3 text-ui font-medium text-muted-foreground transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-firm @2xl:mx-auto"
        >
          <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          <span className="min-w-0 flex-1 truncate text-left">Search or ask AI</span>
          <Kbd className="bg-card">{shortcut}</Kbd>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("chat")}
          aria-current={current === "chat" ? "page" : undefined}
          className="focus-ring press hidden h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-ui font-medium text-ink-64 transition-[background-color,color,scale] duration-[160ms] hover:bg-wash hover:text-foreground aria-[current=page]:bg-wash aria-[current=page]:text-foreground @lg:flex"
        >
          <SparklesIcon aria-hidden className="size-4" />
          Ask AI
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Docs" className="hidden w-56 shrink-0 flex-col gap-4 overflow-y-auto px-3 py-6 @3xl:flex">
          {sections.map((section) => (
            <div key={section} className="flex flex-col gap-0.5">
              <span className="px-2.5 pb-1 text-caption text-muted-foreground">{section}</span>
              {PAGES.filter((page) => page.section === section).map((page) => (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onNavigate(page.id)}
                  aria-current={current === page.id ? "page" : undefined}
                  className="focus-ring rounded-sm px-2.5 py-1.5 text-left text-ui font-medium text-ink-64 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground aria-[current=page]:bg-wash aria-[current=page]:text-foreground"
                >
                  {page.title}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  )
}

function DocArticle({ page }: { page: DocPage }) {
  return (
    <article className="min-h-0 flex-1 overflow-y-auto px-5 py-8 @md:px-10 @md:py-10">
      <div className="mx-auto flex max-w-[640px] flex-col gap-4">
        <span className="text-caption text-muted-foreground">{page.section}</span>
        <h1 className="-mt-2 text-heading font-medium text-foreground @md:text-figure/[38px]">{page.title}</h1>
        <p className="text-title font-normal text-muted-foreground">{page.summary}</p>
        {page.body.map((paragraph) => (
          <p key={paragraph} className="text-prose font-normal text-ink-2">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  )
}

export { AskAiPaletteHost, DocArticle }
