"use client"

import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { FAQS, type FaqItem } from "@/components/sections/faq-section-data"
import { ActionLink, SECTION_COLUMN, SECTION_PAD, SectionIntro, type SectionAction } from "@/components/sections/marketing-copy"

type FaqSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items?: FaqItem[]
  layout?: "stacked" | "split"
  searchable?: boolean
  surface?: "background" | "stage"
  contact?: (SectionAction & { text?: string }) | null
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const lower = text.toLowerCase()
  const parts: React.ReactNode[] = []
  let from = 0
  for (let at = lower.indexOf(query, from); at >= 0; at = lower.indexOf(query, from)) {
    parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="rounded-dot bg-[color-mix(in_srgb,var(--pt-signal)_18%,transparent)] text-inherit">
        {text.slice(at, at + query.length)}
      </mark>
    )
    from = at + query.length
  }
  parts.push(text.slice(from))
  return <>{parts}</>
}

function FaqSection({
  eyebrow = "FAQ",
  title = "Questions, answered.",
  description = "What people ask before they bring Poteto to work.",
  items = FAQS,
  layout = "stacked",
  searchable = false,
  surface = "background",
  contact = { text: "Still have a question?", label: "Ask the support team", href: "#" },
  className,
  ...props
}: FaqSectionProps) {
  const id = React.useId()
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()
  const shown = needle ? items.filter((item) => `${item.question}\n${item.answer}`.toLowerCase().includes(needle)) : items
  const split = layout === "split"
  const stage = surface === "stage"

  const search = searchable && (
    <InputGroup className={cn("h-11 w-full max-w-md", stage && "bg-card hover:bg-card")}>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search questions"
        aria-label="Search questions"
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setQuery("")}>
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )

  const list = (
    <div className={cn("w-full", stage && "rounded-xl bg-card p-2")}>
      {searchable && (
        <p className="sr-only" aria-live="polite">
          {needle ? `${shown.length} of ${items.length} questions match` : ""}
        </p>
      )}
      {shown.length ? (
        <Accordion defaultValue={[items[0]?.question]}>
          {shown.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger className="min-h-14 px-5 py-4 text-title">
                <span className="text-balance">
                  <Highlight text={item.question} query={needle} />
                </span>
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl px-5 pb-5 text-prose font-normal text-pretty">
                {item.answer.split("\n\n").map((paragraph) => (
                  <p key={paragraph}>
                    <Highlight text={paragraph} query={needle} />
                  </p>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <Empty className="py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No questions match {"\u201c"}{query.trim()}{"\u201d"}</EmptyTitle>
            <EmptyDescription>Try a shorter word, or ask the team directly.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" onClick={() => setQuery("")}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  )

  const contactLine = contact && (
    <p className={cn("flex flex-wrap items-center gap-x-2 text-label text-muted-foreground", !split && "justify-center")}>
      {contact.text}
      <ActionLink action={contact} className="-mx-2" />
    </p>
  )

  return (
    <section
      data-slot="faq-section"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", stage ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      {split ? (
        <div className={cn(SECTION_COLUMN, SECTION_PAD, "grid gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @3xl:gap-16")}>
          <div className="flex flex-col items-start gap-8 @3xl:sticky @3xl:top-8 @3xl:self-start">
            <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} align="start" />
            {search}
            {contactLine}
          </div>
          {list}
        </div>
      ) : (
        <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
          <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
          {search && <div className="mt-10 flex w-full justify-center">{search}</div>}
          <div className={cn("w-full max-w-3xl", searchable ? "mt-6" : "mt-12")}>{list}</div>
          {contactLine && <div className="mt-8">{contactLine}</div>}
        </div>
      )}
    </section>
  )
}

export { FaqSection }
export type { FaqSectionProps }
