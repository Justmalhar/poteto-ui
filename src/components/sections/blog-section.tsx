"use client"

import * as React from "react"
import { ArrowRightIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { BLOG_POSTS, type BlogPost } from "@/components/sections/blog-section-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type BlogSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  posts?: BlogPost[]
  /** The id of the post to lead with. Pass null for a plain list. */
  featured?: string | null
  filters?: boolean
  /** Posts shown before Show more. */
  limit?: number
}

const ALL = "All"
const DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()

// The title link covers the whole post, so the post is one target and one tab stop.
const COVER = "outline-none after:absolute after:inset-0 after:rounded-[inherit]"

function PostDate({ date, className }: { date: string; className?: string }) {
  return (
    <time dateTime={date} className={cn("tabular-nums", className)}>
      {DAY.format(new Date(date))}
    </time>
  )
}

function Featured({ post }: { post: BlogPost }) {
  return (
    <article className="group/post relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl bg-stage p-6 has-[a:focus-visible]:shadow-focus @3xl:min-h-[380px] @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-16 @3xl:p-10">
      <div className="flex flex-col items-start gap-10 @3xl:justify-between">
        <p className="flex gap-4 text-ui font-medium text-ink-64">
          <span className="text-foreground">{post.category}</span>
          <PostDate date={post.date} />
        </p>
        <h3 className="font-display text-[28px]/[32px] font-semibold tracking-[-0.03em] text-balance wrap-anywhere @2xl:text-[44px]/[48px]">
          <a href={post.href} className={COVER}>{post.title}</a>
        </h3>
      </div>
      <div className="mt-6 flex flex-col justify-between gap-8 @3xl:mt-0">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image.src} alt={post.image.alt} className="aspect-video w-full rounded-md object-cover" />
        ) : (
          <span aria-hidden className="hidden size-11 place-items-center self-end rounded-full bg-primary text-primary-foreground transition-[scale] duration-[160ms] ease-out-soft group-active/post:scale-[0.96] @3xl:grid motion-reduce:transition-none">
            <ArrowRightIcon className="size-5" />
          </span>
        )}
        <div className="flex flex-col gap-6">
          <p className="text-title font-normal text-pretty text-ink-64">{post.excerpt}</p>
          <div className="flex items-center gap-2.5 text-ui">
            {post.author && (
              <>
                <Avatar className="[--card:var(--pt-stage)]">
                  <AvatarFallback>{initials(post.author.name)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{post.author.name}</span>
                  {post.author.role && <span className="truncate text-caption text-ink-64">{post.author.role}</span>}
                </span>
              </>
            )}
            <span className="ms-auto shrink-0 text-ink-64">{post.minutes} min read</span>
          </div>
        </div>
      </div>
    </article>
  )
}

function PostRow({ post }: { post: BlogPost }) {
  return (
    <li className="shadow-[0_1px_0_var(--border)] last:shadow-none">
      <article className="group/post relative -mx-3 flex gap-5 rounded-md px-3 py-6 transition-colors duration-[160ms] hover:bg-wash-faint has-[a:focus-visible]:shadow-focus @3xl:gap-10">
        <PostDate date={post.date} className="hidden w-28 shrink-0 pt-0.5 text-ui font-normal text-muted-foreground @3xl:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 className="text-title font-medium text-pretty wrap-anywhere @2xl:text-heading @2xl:font-medium">
            <a href={post.href} className={COVER}>{post.title}</a>
          </h3>
          <p className="max-w-2xl text-label font-normal text-pretty text-muted-foreground">{post.excerpt}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground @3xl:hidden">
            <span className="text-foreground">{post.category}</span>
            <PostDate date={post.date} />
            <span>{post.minutes} min read</span>
          </p>
        </div>
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image.src} alt={post.image.alt} loading="lazy" className="aspect-[4/3] w-24 shrink-0 self-start rounded-sm object-cover @3xl:w-32" />
        )}
        <p className="hidden w-32 shrink-0 flex-col items-end gap-1.5 pt-0.5 text-ui @3xl:flex">
          <span className="font-medium">{post.category}</span>
          <span className="font-normal text-muted-foreground">{post.minutes} min read</span>
        </p>
      </article>
    </li>
  )
}

function BlogSection({
  eyebrow = "Blog",
  title = "Notes from the work.",
  description = "What we tried, what broke and what we kept.",
  posts = BLOG_POSTS,
  featured = posts[0]?.id,
  filters = true,
  limit = 4,
  className,
  ...props
}: BlogSectionProps) {
  const id = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const root = React.useRef<HTMLElement>(null)
  const [category, setCategory] = React.useState(ALL)
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const needle = query.trim().toLowerCase()
  const narrowed = category !== ALL || !!needle
  const lead = narrowed ? undefined : posts.find((post) => post.id === featured)
  const categories = [ALL, ...new Set(posts.map((post) => post.category))]
  const matches = posts
    .filter((post) => post !== lead && (category === ALL || post.category === category) && `${post.title} ${post.excerpt} ${post.author?.name ?? ""}`.toLowerCase().includes(needle))
    .sort((a, b) => b.date.localeCompare(a.date))
  const shown = open || narrowed ? matches : matches.slice(0, limit)
  const clear = () => {
    setQuery("")
    setCategory(ALL)
    root.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus()
  }

  return (
    <section ref={root} data-slot="blog-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} align="start" />
        {filters && (
          <div className="mt-10 flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
            <ToggleGroup aria-label="Category" value={[category]} onValueChange={([next]) => next && setCategory(next)} className="no-scrollbar max-w-full overflow-x-auto">
              {categories.map((item) => (
                <ToggleGroupItem key={item} value={item}>
                  {item}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <InputGroup className="w-full @2xl:w-64">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search posts" aria-label="Search posts" className="[&::-webkit-search-cancel-button]:hidden" />
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setQuery("")}>
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
            <p className="sr-only" aria-live="polite">
              {narrowed ? `${matches.length} ${matches.length === 1 ? "post" : "posts"}` : ""}
            </p>
          </div>
        )}
        <div className={cn("flex flex-col gap-4", filters ? "mt-6" : "mt-12")}>
          {lead && <Featured post={lead} />}
          {shown.length > 0 && (
            <ul ref={list} className="flex flex-col">
              {shown.map((post) => (
                <PostRow key={post.id} post={post} />
              ))}
            </ul>
          )}
          {!shown.length && !lead && (
            <Empty className="min-h-80">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchIcon />
                </EmptyMedia>
                <EmptyTitle>{posts.length ? "No posts match" : "No posts yet"}</EmptyTitle>
                <EmptyDescription>
                  {posts.length ? `Nothing${category === ALL ? "" : ` in ${category}`} mentions \u201c${query.trim()}\u201d.` : "The first one will show up here."}
                </EmptyDescription>
              </EmptyHeader>
              {posts.length > 0 && (
                <EmptyContent>
                  <Button variant="secondary" onClick={clear}>
                    Show every post
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          )}
          {shown.length < matches.length && (
            <Button
              variant="secondary"
              className="self-center"
              onClick={() => {
                setOpen(true)
                // The button leaves, so focus moves on to the first post it revealed.
                requestAnimationFrame(() => list.current?.querySelectorAll<HTMLElement>("h3 a")[limit]?.focus({ preventScroll: true }))
              }}
            >
              Show {matches.length - shown.length} more
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

export { BlogSection, BLOG_POSTS }
export type { BlogSectionProps, BlogPost }
